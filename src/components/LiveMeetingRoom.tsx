import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  HeartHandshake,
  HelpCircle,
  Mic,
  MicOff,
  PhoneOff,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  Wind,
} from 'lucide-react';
import {
  ADVISORY_PHASES,
  CLIENT_MOODS,
  CLIENT_PERSONALITIES,
  DIFFICULTY_CONFIG,
} from '../data/scenarios';
import { AudioInputDevice, LiveAudioEngine } from '../services/audioEngine';
import { connectGeminiLiveSession, LiveSessionHandle } from '../services/geminiLive';
import { BuddhaCoachCard, LotusIcon } from './BuddhaCoachCard';
import {
  AppSettings,
  ClientMood,
  ClientPersonality,
  ClientScenario,
  DifficultyLevel,
  PracticeModeConfig,
  TranscriptEntry,
} from '../types';

interface LiveMeetingRoomProps {
  settings: AppSettings;
  scenario: ClientScenario;
  mode: PracticeModeConfig;
  difficulty: DifficultyLevel;
  mood: ClientMood;
  personality: ClientPersonality;
  customPersonaNote?: string;
  onEndSession: (
    transcript: TranscriptEntry[],
    durationSeconds: number,
    advisorTalkPct?: number
  ) => void;
  onCancel: () => void;
}

const FALLBACK_LIVE_MODEL = 'gemini-2.5-flash-native-audio-preview-12-2025';

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const LiveMeetingRoom: React.FC<LiveMeetingRoomProps> = ({
  settings,
  scenario,
  mode,
  difficulty,
  mood,
  personality,
  customPersonaNote,
  onEndSession,
  onCancel,
}) => {
  const [status, setStatus] = useState<'connecting' | 'live' | 'error'>('connecting');
  const [statusNote, setStatusNote] = useState('Requesting microphone & connecting…');
  const [activeModel, setActiveModel] = useState(settings.liveModel);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [audioSuspended, setAudioSuspended] = useState(false);

  const [isMuted, setIsMuted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [micLevel, setMicLevel] = useState(0);
  const [speakerLevel, setSpeakerLevel] = useState(0);
  const [audioChunksSent, setAudioChunksSent] = useState(0);
  const [inputDevices, setInputDevices] = useState<AudioInputDevice[]>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [advisorTalkTicks, setAdvisorTalkTicks] = useState(0);
  const [clientTalkTicks, setClientTalkTicks] = useState(0);

  // Safety-net coach, Buddha coach & dossier state
  const [showCoach, setShowCoach] = useState(
    difficulty === 'gentle' || mode.id !== 'full-mock'
  );
  const [showBuddha, setShowBuddha] = useState(true);
  const [showDossier, setShowDossier] = useState(true);
  const [activePhaseIndex, setActivePhaseIndex] = useState(mode.focusPhaseIndex ?? 0);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [finsaChecked, setFinsaChecked] = useState<Record<string, boolean>>({
    segmentation: false,
    disclosures: false,
    riskProfile: false,
    suitability: false,
    protocol: false,
  });
  const [showFreezeHelper, setShowFreezeHelper] = useState(false);

  // Transcript & text fallback
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [showTranscript, setShowTranscript] = useState(true);
  const [textInput, setTextInput] = useState('');

  const sessionRef = useRef<LiveSessionHandle | null>(null);
  const audioRef = useRef<LiveAudioEngine | null>(null);
  const transcriptRef = useRef<TranscriptEntry[]>([]);
  const elapsedRef = useRef(0);
  const isEndingRef = useRef(false);
  const advisorTicksRef = useRef(0);
  const clientTicksRef = useRef(0);
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  const appendTranscriptDelta = (speaker: 'advisor' | 'client', delta: string) => {
    if (!delta) return;
    setTranscript((prev) => {
      const last = prev[prev.length - 1];
      let next: TranscriptEntry[];
      if (last && last.speaker === speaker && Date.now() - last.timestamp < 12000) {
        next = [
          ...prev.slice(0, -1),
          {
            ...last,
            text: last.text + delta,
            timestamp: Date.now(),
          },
        ];
      } else {
        next = [
          ...prev,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            speaker,
            text: delta.trimStart(),
            timestamp: Date.now(),
          },
        ];
      }
      transcriptRef.current = next;
      return next;
    });
  };

  useEffect(() => {
    if (showTranscript) {
      transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript, showTranscript]);

  // Timer
  useEffect(() => {
    if (status !== 'live') return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        elapsedRef.current = prev + 1;
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [status]);

  // Connect Mic FIRST (while user click gesture is fresh), then Live API with automatic fallback
  useEffect(() => {
    let cancelled = false;

    async function connectWithModel(modelToUse: string, allowFallback: boolean) {
      let setupCompleted = false;
      setActiveModel(modelToUse);
      setStatusNote(`Connecting to ${modelToUse}…`);

      const session = await connectGeminiLiveSession({
        apiKey: settings.apiKey,
        model: modelToUse,
        scenario,
        mode,
        difficulty,
        mood,
        personality,
        customPersonaNote,
        callbacks: {
          onOpen: () => {
            if (!cancelled) {
              setStatusNote('Connected — finalizing voice session…');
            }
          },
          onSetupComplete: () => {
            setupCompleted = true;
            if (cancelled) return;
            setStatus('live');
            setErrorMessage(null);
            // Check if browser suspended AudioContext
            const state = audioRef.current?.getAudioState();
            if (state && (state.input === 'suspended' || state.output === 'suspended')) {
              setAudioSuspended(true);
            }
            // Trigger a brief arrival greeting so the advisor leads the meeting (matching real SAQ CWMA format)
            sessionRef.current?.sendTextMessage(
              '(You have just sat down in the private banking meeting room. Give only a brief 1-sentence polite hello like "Good morning, thank you for having me today" and wait for the advisor to welcome you and lead the meeting.)'
            );
          },
          onAudioOutput: (base64Pcm24k) => {
            audioRef.current?.playPcm24kBase64(base64Pcm24k);
          },
          onInterrupted: () => {
            audioRef.current?.clearPlaybackQueue();
          },
          onUserTranscript: (text) => {
            appendTranscriptDelta('advisor', text);
          },
          onClientTranscript: (text) => {
            appendTranscriptDelta('client', text);
          },
          onTurnComplete: () => {
            // Turn boundary
          },
          onError: (msg) => {
            if (cancelled || isEndingRef.current) return;
            setStatus('error');
            setErrorMessage(msg);
          },
          onClose: (code, reason) => {
            if (cancelled || isEndingRef.current) return;
            // If primary model closed before setupComplete (e.g., model not available on key), auto-fallback once!
            if (
              !setupCompleted &&
              allowFallback &&
              modelToUse !== FALLBACK_LIVE_MODEL
            ) {
              setStatusNote(
                `${modelToUse} unavailable (${code}${reason ? `: ${reason}` : ''}) — switching to fallback voice model…`
              );
              void connectWithModel(FALLBACK_LIVE_MODEL, false).catch((err) => {
                if (!cancelled) {
                  setStatus('error');
                  setErrorMessage(
                    err instanceof Error ? err.message : 'Fallback model connection failed.'
                  );
                }
              });
              return;
            }

            setStatus('error');
            const detail = reason
              ? `${reason} (code ${code})`
              : `WebSocket closed unexpectedly (code ${code || 'unknown'})`;
            setErrorMessage(
              `Voice session disconnected: ${detail}. Check that your Gemini API key has Live API access, or switch the Live Voice Model in Settings.`
            );
          },
        },
      });

      if (cancelled) {
        session.close();
        return;
      }
      sessionRef.current = session;
    }

    async function boot() {
      try {
        // 1. Start microphone & AudioContext IMMEDIATELY so user gesture is preserved
        const audio = new LiveAudioEngine();
        audioRef.current = audio;
        await audio.start({
          onAudioChunk: (chunk) => {
            const sent = sessionRef.current?.sendAudioChunk(chunk);
            if (sent) {
              setAudioChunksSent((c) => c + 1);
            }
          },
          onMicLevel: (lvl) => {
            setMicLevel(lvl);
            if (lvl > 0.08) {
              advisorTicksRef.current += 1;
              if (advisorTicksRef.current % 3 === 0) {
                setAdvisorTalkTicks(advisorTicksRef.current);
              }
            }
          },
          onSpeakerLevel: (lvl) => {
            setSpeakerLevel(lvl);
            if (lvl > 0.05) {
              clientTicksRef.current += 1;
              if (clientTicksRef.current % 3 === 0) {
                setClientTalkTicks(clientTicksRef.current);
              }
            }
          },
        });

        const { devices, activeDeviceId } = await audio.listInputDevices();
        if (!cancelled) {
          setInputDevices(devices);
          setSelectedDeviceId(activeDeviceId);
        }

        if (cancelled) {
          await audio.stop();
          return;
        }

        // 2. Connect to Gemini Live API (with automatic fallback if gemini-4-live isn't enabled on the key)
        await connectWithModel(settings.liveModel, true);
      } catch (err) {
        if (!cancelled) {
          const msg =
            err instanceof Error
              ? err.message
              : 'Could not start voice session. Check microphone permissions and your Gemini API key.';
          setStatus('error');
          setErrorMessage(msg);
        }
      }
    }

    void boot();

    return () => {
      cancelled = true;
      isEndingRef.current = true;
      sessionRef.current?.close();
      sessionRef.current = null;
      void audioRef.current?.stop();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleResumeAudio = async () => {
    const ok = await audioRef.current?.ensureResumed();
    if (ok) setAudioSuspended(false);
  };

  const toggleMute = () => {
    void handleResumeAudio();
    const next = !isMuted;
    setIsMuted(next);
    audioRef.current?.setMuted(next);
    if (next) {
      sessionRef.current?.sendAudioStreamEnd();
    }
  };

  const handleSwitchMic = async (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    try {
      await audioRef.current?.switchMicrophone(deviceId);
      setAudioSuspended(false);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not switch microphone.'
      );
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    void handleResumeAudio();
    const trimmed = textInput.trim();
    if (!trimmed || !sessionRef.current) return;
    sessionRef.current.sendTextMessage(trimmed);
    appendTranscriptDelta('advisor', trimmed);
    setTextInput('');
  };

  const handleFinish = async () => {
    isEndingRef.current = true;
    sessionRef.current?.close();
    await audioRef.current?.stop();
    const totalTicks = advisorTicksRef.current + clientTicksRef.current;
    const talkPct =
      totalTicks > 10
        ? Math.round((advisorTicksRef.current / totalTicks) * 100)
        : undefined;
    onEndSession(transcriptRef.current, elapsedRef.current, talkPct);
  };

  const totalTalkTicks = advisorTalkTicks + clientTalkTicks;
  const advisorTalkPct =
    totalTalkTicks > 10
      ? Math.round((advisorTalkTicks / totalTalkTicks) * 100)
      : null;

  const activePhase = ADVISORY_PHASES[activePhaseIndex];
  const isClientSpeaking = speakerLevel > 0.04;
  const isAdvisorSpeaking = !isMuted && micLevel > 0.05;

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1A2433] flex flex-col">
      {/* Top Control Bar */}
      <header className="h-16 bg-white border-b border-[#E5E0D5] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={`h-2.5 w-2.5 rounded-full shrink-0 ${
              status === 'live'
                ? 'bg-[#2B8A68] animate-pulse'
                : status === 'connecting'
                  ? 'bg-[#D69E2E] animate-pulse'
                  : 'bg-[#C53030]'
            }`}
          />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-[#1A2433] truncate">
              {scenario.name}
            </div>
            <div className="text-[11px] text-[#647082] truncate">
              {mode.shortLabel} · {CLIENT_MOODS[mood].shortLabel} &amp;{' '}
              {CLIENT_PERSONALITIES[personality].shortLabel} ·{' '}
              <span className="font-mono text-[10px]">{activeModel}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F1EA] text-xs font-mono font-medium text-[#1A2433]">
            <Clock className="h-3.5 w-3.5 text-[#8C6D32]" />
            {formatTimer(elapsedSeconds)}
          </div>

          <button
            onClick={() => setShowBuddha((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              showBuddha
                ? 'border-[#C5A467] bg-[#FDF7E8] text-[#7D5D22]'
                : 'border-[#D8D2C5] bg-white text-[#526072] hover:bg-[#FAF8F3]'
            }`}
          >
            <LotusIcon className="h-3.5 w-3.5 text-[#B08D4A]" />
            <span className="hidden sm:inline">Buddha Coach</span>
          </button>

          <button
            onClick={() => setShowCoach((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              showCoach
                ? 'border-[#1A2433] bg-[#1A2433] text-white'
                : 'border-[#D8D2C5] bg-white text-[#1A2433] hover:bg-[#FAF8F3]'
            }`}
          >
            <HeartHandshake className="h-3.5 w-3.5 text-[#E5C98E]" />
            <span className="hidden sm:inline">Safety-Net Coach</span>
          </button>

          <button
            onClick={handleFinish}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#9E362E] hover:bg-[#822B24] text-white text-xs font-medium transition-colors cursor-pointer shadow-xs"
          >
            <PhoneOff className="h-3.5 w-3.5" />
            <span>End &amp; Grade</span>
          </button>
        </div>
      </header>

      {/* Main Split Stage */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center Voice Stage */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Voice Orb Card */}
          <div className="rounded-3xl bg-white border border-[#E5E0D5] shadow-sm p-6 sm:p-10 flex flex-col items-center text-center relative overflow-hidden">
            {status === 'error' ? (
              <div className="max-w-md py-6 space-y-4">
                <div className="h-12 w-12 rounded-2xl bg-[#FBECEB] text-[#9E362E] flex items-center justify-center mx-auto">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <h2 className="text-2xl font-semibold text-[#1A2433]">
                  Voice Session Interrupted
                </h2>
                <p className="text-xs text-[#5B6778] leading-relaxed">
                  {errorMessage ||
                    'Please check your Gemini API key, microphone permissions, or try switching the Live Voice Model in Settings.'}
                </p>
                <div className="flex items-center justify-center gap-3">
                  <button
                    onClick={onCancel}
                    className="px-5 py-2.5 rounded-xl bg-[#1A2433] text-white text-xs font-medium cursor-pointer"
                  >
                    Back to Setup
                  </button>
                </div>
              </div>
            ) : (
              <>
                {audioSuspended && (
                  <button
                    onClick={() => void handleResumeAudio()}
                    className="mb-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FDF3E3] border border-[#E5C98E] text-xs font-semibold text-[#8C6D32] cursor-pointer hover:bg-[#F7E8CC]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Browser paused audio — click here to activate microphone &amp; speaker
                  </button>
                )}

                {/* Calming Visual Voice Orb */}
                <div className="relative h-44 w-44 flex items-center justify-center my-2">
                  <div
                    className={`absolute inset-0 rounded-full transition-transform duration-150 ${
                      isClientSpeaking
                        ? 'bg-[#C5A467]/25'
                        : isAdvisorSpeaking
                          ? 'bg-[#2B8A68]/20'
                          : 'bg-[#1A2433]/8 animate-gentle-pulse'
                    }`}
                    style={{
                      transform: `scale(${
                        1 + Math.max(speakerLevel, micLevel) * 0.45
                      })`,
                    }}
                  />
                  <div
                    className={`relative h-28 w-28 rounded-full flex flex-col items-center justify-center shadow-lg transition-colors duration-300 ${
                      isClientSpeaking
                        ? 'bg-gradient-to-br from-[#C5A467] to-[#9E7D3F] text-white'
                        : isMuted
                          ? 'bg-[#8D99A8] text-white'
                          : 'bg-gradient-to-br from-[#1A2433] to-[#2B3D55] text-[#E5C98E]'
                    }`}
                  >
                    {isClientSpeaking ? (
                      <Volume2 className="h-8 w-8" />
                    ) : isMuted ? (
                      <MicOff className="h-8 w-8" />
                    ) : (
                      <Mic className="h-8 w-8" />
                    )}
                  </div>
                </div>

                <div className="mt-2 space-y-1.5">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#8C6D32]">
                    {status === 'connecting'
                      ? statusNote
                      : isClientSpeaking
                        ? `${scenario.name} is speaking`
                        : isMuted
                          ? 'Microphone muted — take a breath'
                          : isAdvisorSpeaking
                            ? 'Hearing your voice…'
                            : 'Live — speak naturally whenever you’re ready'}
                  </div>

                  {/* Live Mic Input Level Meter + Device Selector */}
                  <div className="flex flex-col items-center gap-2 pt-1.5">
                    <div className="flex items-center justify-center gap-2.5">
                      <span className="text-[10px] font-medium text-[#7B8797]">Mic</span>
                      <div className="w-32 h-2 rounded-full bg-[#EFECE4] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#2B8A68] transition-all duration-75"
                          style={{ width: `${Math.min(100, Math.round(micLevel * 100))}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-[#7B8797]">
                        {audioChunksSent > 0 ? `${audioChunksSent} pkts` : 'idle'}
                      </span>
                    </div>

                    {inputDevices.length > 0 && (
                      <select
                        value={selectedDeviceId}
                        onChange={(e) => void handleSwitchMic(e.target.value)}
                        aria-label="Select microphone"
                        className="max-w-xs rounded-lg border border-[#E2DDD2] bg-[#FAF9F6] px-2.5 py-1 text-[11px] text-[#526072] focus:outline-none focus:ring-1 focus:ring-[#C5A467]"
                      >
                        {inputDevices.map((d) => (
                          <option key={d.deviceId} value={d.deviceId}>
                            Mic: {d.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {/* Live Talk-Time Balance Meter (Active Listening Coach) */}
                    {advisorTalkPct !== null && (
                      <div className="mt-1 w-full max-w-xs rounded-xl bg-[#FAF9F6] border border-[#EAE5DA] px-3 py-2 space-y-1">
                        <div className="flex items-center justify-between text-[10px] font-medium">
                          <span className="text-[#526072]">
                            Talk Balance: <strong className="text-[#1A2433]">You {advisorTalkPct}%</strong> · Client {100 - advisorTalkPct}%
                          </span>
                          <span
                            className={
                              advisorTalkPct > 60
                                ? 'text-[#9A6316] font-semibold'
                                : 'text-[#226B51] font-semibold'
                            }
                          >
                            {advisorTalkPct > 60 ? 'Ask an open Q' : 'Great balance'}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#E5E0D5] overflow-hidden flex">
                          <div
                            className={`h-full transition-all duration-300 ${
                              advisorTalkPct > 60 ? 'bg-[#D69E2E]' : 'bg-[#2B8A68]'
                            }`}
                            style={{ width: `${advisorTalkPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Primary Controls */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                  <button
                    onClick={toggleMute}
                    disabled={status !== 'live'}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium border transition-colors cursor-pointer ${
                      isMuted
                        ? 'border-[#9E362E] bg-[#FBECEB] text-[#9E362E]'
                        : 'border-[#D8D2C5] bg-[#FAF9F6] text-[#1A2433] hover:bg-[#EFECE4]'
                    }`}
                  >
                    {isMuted ? (
                      <>
                        <MicOff className="h-4 w-4" />
                        Unmute Mic
                      </>
                    ) : (
                      <>
                        <Mic className="h-4 w-4" />
                        Mute / Pause
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => {
                      setShowCoach(true);
                      setShowFreezeHelper((v) => !v);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium bg-[#F2ECE0] hover:bg-[#E7DEC9] text-[#7A5D26] transition-colors cursor-pointer"
                  >
                    <Wind className="h-4 w-4" />
                    I Froze — Help Me Bridge
                  </button>
                </div>

                {/* Text Fallback Bar */}
                <form
                  onSubmit={handleSendText}
                  className="mt-6 w-full max-w-md flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    disabled={status !== 'live'}
                    placeholder="Or type a response here if you prefer…"
                    className="flex-1 rounded-xl border border-[#E2DDD2] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1A2433] focus:outline-none focus:ring-2 focus:ring-[#C5A467]/50"
                  />
                  <button
                    type="submit"
                    disabled={status !== 'live' || !textInput.trim()}
                    className="p-2 rounded-xl bg-[#1A2433] text-white disabled:opacity-40 cursor-pointer"
                    aria-label="Send text response"
                  >
                    <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Separate Buddha Coach Encouragement Companion */}
          {showBuddha && (
            <BuddhaCoachCard
              apiKey={settings.apiKey}
              scoringModel={settings.scoringModel}
              clientName={scenario.name}
              transcript={transcript}
              advisorTalkPct={advisorTalkPct}
              onClose={() => setShowBuddha(false)}
            />
          )}

          {/* Collapsible Live Transcript */}
          <div className="rounded-2xl bg-white border border-[#E5E0D5] overflow-hidden shadow-xs">
            <button
              onClick={() => setShowTranscript((v) => !v)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-[#526072] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
            >
              <span>Live Transcript ({transcript.length} turns)</span>
              {showTranscript ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>

            {showTranscript && (
              <div className="border-t border-[#EFECE4] p-4 max-h-64 overflow-y-auto space-y-3 bg-[#FAF9F6]">
                {transcript.length === 0 ? (
                  <p className="text-xs text-[#7B8797] text-center py-4">
                    Transcript will appear here automatically as you and the client speak.
                  </p>
                ) : (
                  transcript.map((entry) => (
                    <div
                      key={entry.id}
                      className={`flex flex-col ${
                        entry.speaker === 'advisor' ? 'items-end' : 'items-start'
                      }`}
                    >
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#7B8797] mb-1">
                        {entry.speaker === 'advisor' ? 'You (Advisor)' : scenario.name}
                      </span>
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                          entry.speaker === 'advisor'
                            ? 'bg-[#1A2433] text-white'
                            : 'bg-white border border-[#E5E0D5] text-[#1A2433]'
                        }`}
                      >
                        {entry.text}
                      </div>
                    </div>
                  ))
                )}
                <div ref={transcriptEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Client Dossier Recap + Safety-Net Coach */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Client Dossier Recap (always available like prepared exam notes) */}
          <div className="rounded-2xl bg-white border border-[#E5E0D5] overflow-hidden shadow-xs">
            <button
              onClick={() => setShowDossier((v) => !v)}
              className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#8C6D32] hover:bg-[#FAF9F6] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <BookOpen className="h-3.5 w-3.5" />
                Client Dossier Recap
              </span>
              {showDossier ? (
                <ChevronUp className="h-4 w-4 text-[#647082]" />
              ) : (
                <ChevronDown className="h-4 w-4 text-[#647082]" />
              )}
            </button>

            {showDossier && (
              <div className="border-t border-[#EFECE4] px-5 py-4 space-y-3 bg-[#FAF9F6]/60">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#1A2433]">
                      {scenario.name}
                    </div>
                    <div className="text-[11px] text-[#647082]">{scenario.subtitle}</div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2ECE0] text-[#8C6D32]">
                    {scenario.aum}
                  </span>
                </div>

                <div className="text-[11px] text-[#526072]">
                  <span className="font-semibold text-[#1A2433]">FinSA Segment: </span>
                  {scenario.segment}
                </div>

                {scenario.isCustom ? (
                  <p className="text-xs text-[#3D4B5E] leading-relaxed whitespace-pre-wrap max-h-44 overflow-y-auto">
                    {scenario.customDossierText || scenario.summary}
                  </p>
                ) : (
                  <ul className="space-y-1.5 text-xs text-[#3D4B5E]">
                    {scenario.dossierBullets.map((b, i) => (
                      <li key={i} className="flex gap-2 leading-relaxed">
                        <span className="text-[#C5A467] font-bold">•</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          {showCoach && (
            <>
            {showFreezeHelper && (
              <div className="rounded-2xl bg-[#FDF9F0] border border-[#DFC99B] p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C6D32]">
                    <Sparkles className="h-3.5 w-3.5" />
                    Calm Reset &amp; Bridge Phrases
                  </div>
                  <button
                    onClick={() => setShowFreezeHelper(false)}
                    className="text-xs text-[#8C6D32] hover:underline cursor-pointer"
                  >
                    Hide
                  </button>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/80 border border-[#EDE2C8]">
                  <div className="h-8 w-8 rounded-full bg-[#C5A467]/30 flex items-center justify-center shrink-0 animate-breath">
                    <Wind className="h-4 w-4 text-[#8C6D32]" />
                  </div>
                  <p className="text-xs text-[#4A5568] leading-relaxed">
                    <strong>Breathe in for 4s, out for 4s.</strong> A short pause actually makes a private banker sound thoughtful and composed. Use any phrase below to regain control:
                  </p>
                </div>

                <div className="space-y-2">
                  {activePhase.bridgePhrases.map((phrase, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-white border border-[#EFE6D2] text-xs text-[#1A2433] leading-relaxed"
                    >
                      {phrase}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-white border border-[#E5E0D5] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#526072]">
                  CWMA Advisory Phase Guide
                </span>
                <span className="text-[11px] text-[#8C6D32] font-medium">
                  {activePhase.timeGuide}
                </span>
              </div>

              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {ADVISORY_PHASES.map((phase) => (
                  <button
                    key={phase.id}
                    onClick={() => setActivePhaseIndex(phase.index)}
                    className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                      activePhaseIndex === phase.index
                        ? 'bg-[#1A2433] text-white'
                        : 'bg-[#F2EFE8] text-[#526072] hover:bg-[#E7E2D8]'
                    }`}
                  >
                    {phase.index + 1}. {phase.title.split(' ')[1]}
                  </button>
                ))}
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#1A2433]">
                  {activePhase.title}
                </h3>
                <p className="mt-1 text-xs text-[#5B6778] leading-relaxed">
                  {activePhase.goal}
                </p>
              </div>

              <div className="space-y-2">
                {activePhase.checklist.map((item, i) => {
                  const key = `${activePhase.id}-${i}`;
                  const checked = Boolean(checkedItems[key]);
                  return (
                    <button
                      key={key}
                      onClick={() =>
                        setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border text-xs transition-colors cursor-pointer ${
                        checked
                          ? 'border-[#C7E5D9] bg-[#F2FAF6] text-[#226B51] line-through opacity-80'
                          : 'border-[#EFECE4] bg-[#FAF9F6] text-[#1A2433] hover:border-[#C5A467]'
                      }`}
                    >
                      {checked ? (
                        <CheckCircle2 className="h-4 w-4 text-[#2B8A68] shrink-0 mt-0.5" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#B6BFC9] shrink-0 mt-0.5" />
                      )}
                      <span>{item}</span>
                    </button>
                  );
                })}
              </div>

              {!showFreezeHelper && (
                <button
                  onClick={() => setShowFreezeHelper(true)}
                  className="w-full py-2 px-3 rounded-xl border border-[#E5D7B8] bg-[#FDF9F0] text-xs font-medium text-[#8C6D32] hover:bg-[#F7EEDB] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Show Bridge Phrases for {activePhase.title.split('.')[0]}
                </button>
              )}
            </div>

            <div className="rounded-2xl bg-white border border-[#E5E0D5] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#526072]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#2B6B57]" />
                FinSA Mandatory Checkpoints
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'segmentation', label: 'Client Segmentation' },
                  { key: 'disclosures', label: 'Fees & Conflicts' },
                  { key: 'riskProfile', label: 'Capacity vs. Tolerance' },
                  { key: 'suitability', label: 'Suitability Check' },
                  { key: 'protocol', label: 'Advisory Protocol' },
                ].map((item) => {
                  const active = finsaChecked[item.key];
                  return (
                    <button
                      key={item.key}
                      onClick={() =>
                        setFinsaChecked((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                        active
                          ? 'border-[#2B8A68] bg-[#E6F4EE] text-[#226B51]'
                          : 'border-[#E2DDD2] bg-[#FAF9F6] text-[#526072] hover:border-[#C5A467]'
                      }`}
                    >
                      {active ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <Circle className="h-3.5 w-3.5 text-[#B6BFC9]" />
                      )}
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};
