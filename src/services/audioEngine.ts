/**
 * Browser PCM Audio Engine for Gemini Live API
 * - Uses modern AudioWorkletNode (inline Blob URL, zero external files) with ScriptProcessorNode fallback
 * - Requests 16kHz native AudioContext (with automatic fallback resampling) for crisp 16-bit LE mono PCM
 * - Supports microphone device listing & hot-switching without dropping the Live session
 * - Plays back 24kHz 16-bit LE mono PCM gaplessly with instant barge-in cancellation
 */

const WORKLET_CODE = `
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buffer = [];
    this._targetSize = 1600; // ~100ms at 16kHz
  }
  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const channel = input[0];
    for (let i = 0; i < channel.length; i++) {
      this._buffer.push(channel[i]);
    }
    if (this._buffer.length >= this._targetSize) {
      const chunk = new Float32Array(this._buffer);
      this._buffer = [];
      this.port.postMessage(chunk, [chunk.buffer]);
    }
    return true;
  }
}
registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
`;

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

export interface AudioInputDevice {
  deviceId: string;
  label: string;
}

export class LiveAudioEngine {
  private inputCtx: AudioContext | null = null;
  private outputCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private workletNode: AudioWorkletNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private muteGain: GainNode | null = null;
  private workletUrl: string | null = null;

  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private nextStartTime = 0;
  private isMuted = false;
  private activeDeviceId = '';

  private onAudioChunk?: (base64Pcm16k: string) => void;
  private onMicLevel?: (level: number) => void;
  private onSpeakerLevel?: (level: number) => void;

  async start(callbacks: {
    deviceId?: string;
    onAudioChunk: (base64Pcm16k: string) => void;
    onMicLevel?: (level: number) => void;
    onSpeakerLevel?: (level: number) => void;
  }): Promise<void> {
    this.onAudioChunk = callbacks.onAudioChunk;
    this.onMicLevel = callbacks.onMicLevel;
    this.onSpeakerLevel = callbacks.onSpeakerLevel;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    // 1. Setup output playback context at 24kHz (native Gemini Live output rate)
    if (!this.outputCtx) {
      this.outputCtx = new AudioCtx({ sampleRate: 24000 });
      if (this.outputCtx.state === 'suspended') {
        await this.outputCtx.resume();
      }
      this.nextStartTime = this.outputCtx.currentTime;
    }

    // 2. Setup mic capture
    await this.startMicCapture(callbacks.deviceId);
  }

  private async startMicCapture(deviceId?: string): Promise<void> {
    await this.stopMicCapture();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;

    const audioConstraints: MediaTrackConstraints = {
      channelCount: 1,
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true,
    };
    if (deviceId) {
      audioConstraints.deviceId = { exact: deviceId };
    }

    this.mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: audioConstraints,
    });

    const track = this.mediaStream.getAudioTracks()[0];
    this.activeDeviceId = track?.getSettings().deviceId || deviceId || '';

    // Try native 16kHz AudioContext first (hardware-resamples cleanly in Chrome/Edge)
    try {
      this.inputCtx = new AudioCtx({ sampleRate: 16000 });
    } catch {
      this.inputCtx = new AudioCtx();
    }
    if (this.inputCtx.state === 'suspended') {
      await this.inputCtx.resume();
    }

    const inputSampleRate = this.inputCtx.sampleRate;
    this.sourceNode = this.inputCtx.createMediaStreamSource(this.mediaStream);
    this.muteGain = this.inputCtx.createGain();
    this.muteGain.gain.value = 0;

    const handleFloatChunk = (floatData: Float32Array) => {
      if (this.isMuted) {
        this.onMicLevel?.(0);
        return;
      }
      let sumSq = 0;
      for (let i = 0; i < floatData.length; i++) {
        sumSq += floatData[i] * floatData[i];
      }
      const rms = Math.sqrt(sumSq / Math.max(1, floatData.length));
      this.onMicLevel?.(Math.min(1, rms * 6));

      const resampled = downsampleBuffer(floatData, inputSampleRate, 16000);
      const pcm16 = floatTo16BitPCM(resampled);
      const base64 = arrayBufferToBase64(pcm16.buffer as ArrayBuffer);
      this.onAudioChunk?.(base64);
    };

    // Prefer modern AudioWorkletNode (avoids ScriptProcessorNode silence bugs in Chromium)
    if (this.inputCtx.audioWorklet) {
      try {
        const blob = new Blob([WORKLET_CODE], { type: 'application/javascript' });
        this.workletUrl = URL.createObjectURL(blob);
        await this.inputCtx.audioWorklet.addModule(this.workletUrl);
        this.workletNode = new AudioWorkletNode(
          this.inputCtx,
          'pcm-capture-processor'
        );
        this.workletNode.port.onmessage = (event: MessageEvent<Float32Array>) => {
          handleFloatChunk(event.data);
        };
        this.sourceNode.connect(this.workletNode);
        this.workletNode.connect(this.muteGain);
        this.muteGain.connect(this.inputCtx.destination);
        return;
      } catch {
        // Fall through to ScriptProcessorNode fallback
      }
    }

    // Fallback: ScriptProcessorNode
    this.processorNode = this.inputCtx.createScriptProcessor(4096, 1, 1);
    this.processorNode.onaudioprocess = (event) => {
      handleFloatChunk(event.inputBuffer.getChannelData(0));
    };
    this.sourceNode.connect(this.processorNode);
    this.processorNode.connect(this.muteGain);
    this.muteGain.connect(this.inputCtx.destination);
  }

  async switchMicrophone(deviceId: string): Promise<void> {
    await this.startMicCapture(deviceId);
  }

  async listInputDevices(): Promise<{
    devices: AudioInputDevice[];
    activeDeviceId: string;
  }> {
    if (!navigator.mediaDevices?.enumerateDevices) {
      return { devices: [], activeDeviceId: this.activeDeviceId };
    }
    const all = await navigator.mediaDevices.enumerateDevices();
    const devices = all
      .filter((d) => d.kind === 'audioinput')
      .map((d, idx) => ({
        deviceId: d.deviceId,
        label: d.label || `Microphone ${idx + 1}`,
      }));
    return { devices, activeDeviceId: this.activeDeviceId };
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
    const int16 = new Int16Array(
      bytes.buffer,
      bytes.byteOffset,
      Math.floor(bytes.byteLength / 2)
    );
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

  private async stopMicCapture(): Promise<void> {
    if (this.workletNode) {
      this.workletNode.disconnect();
      this.workletNode.port.onmessage = null;
      this.workletNode = null;
    }
    if (this.workletUrl) {
      URL.revokeObjectURL(this.workletUrl);
      this.workletUrl = null;
    }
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
  }

  async stop(): Promise<void> {
    this.clearPlaybackQueue();
    await this.stopMicCapture();
    if (this.outputCtx) {
      await this.outputCtx.close().catch(() => undefined);
      this.outputCtx = null;
    }
  }
}
