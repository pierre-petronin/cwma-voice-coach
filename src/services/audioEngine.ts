/**
 * Browser PCM Audio Engine for Gemini Live API
 * - Captures mic audio, downsamples to 16kHz 16-bit LE mono PCM, emits base64 chunks
 * - Plays back 24kHz 16-bit LE mono PCM gaplessly with instant barge-in cancellation
 */

function floatTo16BitPCM(float32Array: Float32Array): Int16Array {
  const int16 = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return int16;
}

function downsampleBuffer(
  buffer: Float32Array,
  inputRate: number,
  outputRate: number
): Float32Array {
  if (inputRate === outputRate) return buffer;
  const ratio = inputRate / outputRate;
  const newLength = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLength);
  let offsetResult = 0;
  let offsetBuffer = 0;
  while (offsetResult < result.length) {
    const nextOffsetBuffer = Math.round((offsetResult + 1) * ratio);
    let accum = 0;
    let count = 0;
    for (let i = offsetBuffer; i < nextOffsetBuffer && i < buffer.length; i++) {
      accum += buffer[i];
      count++;
    }
    result[offsetResult] = count > 0 ? accum / count : 0;
    offsetResult++;
    offsetBuffer = nextOffsetBuffer;
  }
  return result;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export class LiveAudioEngine {
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private muteGain: GainNode | null = null;

  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private nextStartTime = 0;
  private isMuted = false;

  private onAudioChunk?: (base64Pcm16k: string) => void;
  private onMicLevel?: (level: number) => void;
  private onSpeakerLevel?: (level: number) => void;

  async start(callbacks: {
    onAudioChunk: (base64Pcm16k: string) => void;
    onMicLevel?: (level: number) => void;
    onSpeakerLevel?: (level: number) => void;
  }): Promise<void> {
    this.onAudioChunk = callbacks.onAudioChunk;
    this.onMicLevel = callbacks.onMicLevel;
    this.onSpeakerLevel = callbacks.onSpeakerLevel;

    // 1. Setup output playback context at 24kHz (native Gemini Live output rate)
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.outputCtx = new AudioCtx({ sampleRate: 24000 });
    if (this.outputCtx.state === 'suspended') {
      await this.outputCtx.resume();
    }
    this.nextStartTime = this.outputCtx.currentTime;

    // 2. Setup mic capture
    this.mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        channelCount: 1,
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
      },
    });

    this.inputCtx = new AudioCtx();
    if (this.inputCtx.state === 'suspended') {
      await this.inputCtx.resume();
    }

    this.sourceNode = this.inputCtx.createMediaStreamSource(this.mediaStream);
    // 4096 frames at 48kHz is ~85ms — crisp latency and works universally on GitHub Pages without extra worklet files
    this.processorNode = this.inputCtx.createScriptProcessor(4096, 1, 1);
    this.muteGain = this.inputCtx.createGain();
    this.muteGain.gain.value = 0;

    const inputSampleRate = this.inputCtx.sampleRate;

    this.processorNode.onaudioprocess = (event) => {
      if (this.isMuted) {
        this.onMicLevel?.(0);
        return;
      }
      const inputData = event.inputBuffer.getChannelData(0);

      // Compute RMS for visual orb
      let sumSq = 0;
      for (let i = 0; i < inputData.length; i++) {
        sumSq += inputData[i] * inputData[i];
      }
      const rms = Math.sqrt(sumSq / inputData.length);
      this.onMicLevel?.(Math.min(1, rms * 5));

      const downsampled = downsampleBuffer(inputData, inputSampleRate, 16000);
      const pcm16 = floatTo16BitPCM(downsampled);
      const base64 = arrayBufferToBase64(pcm16.buffer as ArrayBuffer);
      this.onAudioChunk?.(base64);
    };

    this.sourceNode.connect(this.processorNode);
    this.processorNode.connect(this.muteGain);
    this.muteGain.connect(this.inputCtx.destination);
  }

  setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (muted) {
      this.onMicLevel?.(0);
    }
  }

  async ensureResumed(): Promise<boolean> {
    let resumed = true;
    if (this.inputCtx && this.inputCtx.state === 'suspended') {
      await this.inputCtx.resume().catch(() => {
        resumed = false;
      });
    }
    if (this.outputCtx && this.outputCtx.state === 'suspended') {
      await this.outputCtx.resume().catch(() => {
        resumed = false;
      });
    }
    return (
      resumed &&
      this.inputCtx?.state === 'running' &&
      this.outputCtx?.state === 'running'
    );
  }

  getAudioState(): { input: string; output: string } {
    return {
      input: this.inputCtx?.state ?? 'closed',
      output: this.outputCtx?.state ?? 'closed',
    };
  }

  playPcm24kBase64(base64Data: string): void {
    if (!this.outputCtx) return;
    if (this.outputCtx.state === 'suspended') {
      void this.outputCtx.resume();
    }

    const bytes = base64ToUint8Array(base64Data);
    const int16 = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.byteLength / 2));
    const float32 = new Float32Array(int16.length);

    let sumSq = 0;
    for (let i = 0; i < int16.length; i++) {
      const sample = int16[i] / 32768;
      float32[i] = sample;
      sumSq += sample * sample;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, float32.length));
    this.onSpeakerLevel?.(Math.min(1, rms * 4.5));

    const audioBuffer = this.outputCtx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(float32, 0);

    const source = this.outputCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.outputCtx.destination);

    const now = this.outputCtx.currentTime;
    const startAt = Math.max(now + 0.015, this.nextStartTime);
    source.start(startAt);
    this.nextStartTime = startAt + audioBuffer.duration;

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
      if (this.activeSources.size === 0) {
        this.onSpeakerLevel?.(0);
      }
    };
  }

  clearPlaybackQueue(): void {
    for (const src of this.activeSources) {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    }
    this.activeSources.clear();
    if (this.outputCtx) {
      this.nextStartTime = this.outputCtx.currentTime;
    }
    this.onSpeakerLevel?.(0);
  }

  async stop(): Promise<void> {
    this.clearPlaybackQueue();

    if (this.processorNode) {
      this.processorNode.disconnect();
      this.processorNode.onaudioprocess = null;
      this.processorNode = null;
    }
    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }
    if (this.muteGain) {
      this.muteGain.disconnect();
      this.muteGain = null;
    }
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((t) => t.stop());
      this.mediaStream = null;
    }
    if (this.inputCtx) {
      await this.inputCtx.close().catch(() => undefined);
      this.inputCtx = null;
    }
    if (this.outputCtx) {
      await this.outputCtx.close().catch(() => undefined);
      this.outputCtx = null;
    }
  }
}
