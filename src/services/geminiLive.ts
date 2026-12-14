import { GoogleGenAI, Modality } from '@google/genai';
import {
  CLIENT_MOODS,
  CLIENT_PERSONALITIES,
  DIFFICULTY_CONFIG,
} from '../data/scenarios';
import {
  ClientMood,
  ClientPersonality,
  ClientScenario,
  DifficultyLevel,
  PracticeModeConfig,
} from '../types';

export function buildClientSystemInstruction(
  scenario: ClientScenario,
  mode: PracticeModeConfig,
  difficulty: DifficultyLevel,
  mood: ClientMood,
  personality: ClientPersonality,
  customPersonaNote?: string
): string {
  const diff = DIFFICULTY_CONFIG[difficulty];
  const moodCfg = CLIENT_MOODS[mood];
  const persCfg = CLIENT_PERSONALITIES[personality];

  const dossierBlock = scenario.isCustom
    ? `CUSTOM CLIENT DOSSIER PROVIDED BY THE ADVISOR:\n${scenario.customDossierText || scenario.summary}`
    : `CLIENT PROFILE:
- Name: ${scenario.name} (${scenario.subtitle})
- Investable Assets: ${scenario.aum}
- FinSA Client Segment: ${scenario.segment}
- Background: ${scenario.summary}
- Key Dossier Facts:
${scenario.dossierBullets.map((b) => `  * ${b}`).join('\n')}
- Hidden Goals (reveal naturally ONLY when the advisor asks good open-ended questions):
${scenario.hiddenGoals.map((g) => `  * ${g}`).join('\n')}
- FinSA / Suitability Traps to weave in naturally:
${scenario.finsaTraps.map((t) => `  * ${t}`).join('\n')}
- Sample Objections you may raise when appropriate:
${scenario.sampleObjections.map((o) => `  * ${o}`).join('\n')}`;

  return `You are role-playing as a realistic Swiss/Liechtenstein Private Banking client in an official SAQ CWMA (Certified Wealth Management Advisor) & FinSA oral examination simulation.

${dossierBlock}

SESSION MODE: ${mode.label}
${mode.openingContext}

DIFFICULTY & BEHAVIORAL CALIBRATION (${diff.label}):
${diff.promptRules}

INVESTOR MOOD (${moodCfg.label}):
${moodCfg.promptRule}

INVESTOR PERSONALITY (${persCfg.label}):
${persCfg.promptRule}${
    customPersonaNote?.trim()
      ? `\n\nADDITIONAL CUSTOM CLIENT TRAIT:\n${customPersonaNote.trim()}`
      : ''
  }

STRICT ROLE-PLAY RULES:
1. Stay 100% in character as the client at all times. NEVER break character, never give exam coaching or meta-feedback during the call (a separate silent observer grades the transcript afterward).
2. Speak in natural, conversational, concise spoken English (2–4 sentences per turn unless answering a detailed question). Do not deliver long monologues.
3. Let the advisor lead the meeting. Do not volunteer all your financial details at once — reward open-ended questions and active listening by opening up gradually.
4. React naturally to banking jargon: if the advisor uses dense technical jargon without explaining it, politely ask what that means for you in plain English.
5. Keep your tone authentic to a private banking client meeting in Switzerland/Liechtenstein.`;
}

export interface LiveSessionCallbacks {
  onOpen: () => void;
  onSetupComplete: () => void;
  onAudioOutput: (base64Pcm24k: string) => void;
  onInterrupted: () => void;
  onUserTranscript: (text: string) => void;
  onClientTranscript: (text: string) => void;
  onTurnComplete: () => void;
  onError: (message: string) => void;
  onClose: (code: number, reason: string) => void;
}

export interface LiveSessionHandle {
  sendAudioChunk: (base64Pcm16k: string) => boolean;
  sendAudioStreamEnd: () => void;
  sendTextMessage: (text: string) => void;
  close: () => void;
}

export async function connectGeminiLiveSession(params: {
  apiKey: string;
  model: string;
  scenario: ClientScenario;
  mode: PracticeModeConfig;
  difficulty: DifficultyLevel;
  mood: ClientMood;
  personality: ClientPersonality;
  customPersonaNote?: string;
  callbacks: LiveSessionCallbacks;
}): Promise<LiveSessionHandle> {
  const {
    apiKey,
    model,
    scenario,
    mode,
    difficulty,
    mood,
    personality,
    customPersonaNote,
    callbacks,
  } = params;

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { apiVersion: 'v1beta' },
  });

  const systemInstruction = buildClientSystemInstruction(
    scenario,
    mode,
    difficulty,
    mood,
    personality,
    customPersonaNote
  );
  let isReady = false;
  let isClosed = false;

  const session = await ai.live.connect({
    model,
    config: {
      responseModalities: [Modality.AUDIO],
      systemInstruction: {
        parts: [{ text: systemInstruction }],
      },
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: scenario.voiceName || 'Charon',
          },
        },
      },
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      contextWindowCompression: {
        slidingWindow: {},
      },
    },
    callbacks: {
      onopen: () => {
        callbacks.onOpen();
      },
      onmessage: (response) => {
        if (response.setupComplete) {
          isReady = true;
          callbacks.onSetupComplete();
          return;
        }

        const content = response.serverContent;
        if (!content) return;

        if (content.interrupted) {
          callbacks.onInterrupted();
        }

        if (content.modelTurn?.parts) {
          for (const part of content.modelTurn.parts) {
            if (part.inlineData?.data) {
              callbacks.onAudioOutput(part.inlineData.data);
            }
          }
        }

        if (content.inputTranscription?.text) {
          callbacks.onUserTranscript(content.inputTranscription.text);
        }

        if (content.outputTranscription?.text) {
          callbacks.onClientTranscript(content.outputTranscription.text);
        }

        if (content.turnComplete) {
          callbacks.onTurnComplete();
        }
      },
      onerror: (err) => {
        const msg =
          err instanceof Error
            ? err.message
            : typeof err === 'object' && err !== null && 'message' in err
              ? String((err as { message: unknown }).message)
              : 'WebSocket connection error with Gemini Live API.';
        callbacks.onError(msg);
      },
      onclose: (event) => {
        isClosed = true;
        const code =
          event && typeof event === 'object' && 'code' in event
            ? Number((event as { code?: unknown }).code || 0)
            : 0;
        const reason =
          event && typeof event === 'object' && 'reason' in event
            ? String((event as { reason?: unknown }).reason || '')
            : '';
        callbacks.onClose(code, reason);
      },
    },
  });

  return {
    sendAudioChunk: (base64Pcm16k: string) => {
      if (!isReady || isClosed) return false;
      try {
        session.sendRealtimeInput({
          audio: {
            data: base64Pcm16k,
            mimeType: 'audio/pcm;rate=16000',
          },
        });
        return true;
      } catch {
        return false;
      }
    },
    sendAudioStreamEnd: () => {
      if (!isReady || isClosed) return;
      try {
        session.sendRealtimeInput({ audioStreamEnd: true });
      } catch {
        // Ignore
      }
    },
    sendTextMessage: (text: string) => {
      if (!isReady || isClosed) return;
      session.sendRealtimeInput({ text });
    },
    close: () => {
      isClosed = true;
      try {
        session.close();
      } catch {
        // Ignore close errors
      }
    },
  };
}
