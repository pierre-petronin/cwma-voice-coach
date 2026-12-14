import { GoogleGenAI } from '@google/genai';
import { TranscriptEntry } from '../types';

export interface BuddhaMessage {
  quote: string;
  breathCue: string;
}

export const BUDDHA_OPENING_WISDOM: BuddhaMessage[] = [
  {
    quote:
      'Breathe gently. You already carry the knowledge within you — let this meeting be as calm as a shared cup of tea.',
    breathCue: 'Inhale calm for 4s · Exhale tension for 4s',
  },
  {
    quote:
      'You are not here to be perfect; you are here to be present. One clear thought, one warm question at a time.',
    breathCue: 'Soften your shoulders · Unclench your jaw',
  },
  {
    quote:
      'Like a lotus resting on still water, let nervousness float beside you without pulling you under.',
    breathCue: 'One slow breath before you welcome the client',
  },
];

export const BUDDHA_LIVE_ENCOURAGEMENTS: BuddhaMessage[] = [
  {
    quote:
      'A brief pause before answering is not hesitation — it is the mark of a composed, thoughtful mind.',
    breathCue: 'Take one quiet breath, then speak simply',
  },
  {
    quote:
      'Listen with an open palm, not a clenched fist. When you truly listen, the right next question appears effortlessly.',
    breathCue: 'Let the client’s last sentence settle',
  },
  {
    quote:
      'Do not carry the whole hour on your shoulders right now. Only this single sentence matters.',
    breathCue: 'Slow your pace by 10%',
  },
  {
    quote:
      'If an objection feels sharp, meet it like water meets a stone — calmly, without resistance, flowing around it.',
    breathCue: 'Breathe out softly · Acknowledge first',
  },
  {
    quote:
      'You are doing better than your inner critic believes. Stay gentle with yourself and keep moving forward.',
    breathCue: 'Smile softly — your voice carries warmth',
  },
  {
    quote:
      'Clarity grows from stillness. Speak in short, simple sentences as if explaining to a trusted friend.',
    breathCue: 'One idea per breath',
  },
];

export const BUDDHA_TALK_BALANCE_NUDGE: BuddhaMessage = {
  quote:
    'Pause, dear friend. Silence is not emptiness — it is the warm space where the client feels truly heard.',
  breathCue: 'Ask one open question, then rest in listening',
};

export const BUDDHA_SCORECARD_BLESSINGS = {
  passed:
    'Walk forward with quiet joy. Every breath you took in this room deepened your poise — carry this same stillness into exam day.',
  growing:
    'Even the tallest mountain is climbed one steady step at a time. Showing up despite nervousness is already a victory; notice how much stronger you are becoming.',
};

export async function generatePersonalizedBuddhaNote(params: {
  apiKey: string;
  scoringModel: string;
  transcript: TranscriptEntry[];
  clientName: string;
}): Promise<BuddhaMessage> {
  const { apiKey, scoringModel, transcript, clientName } = params;
  if (!apiKey.trim()) {
    return BUDDHA_LIVE_ENCOURAGEMENTS[
      Math.floor(Math.random() * BUDDHA_LIVE_ENCOURAGEMENTS.length)
    ];
  }

  const ai = new GoogleGenAI({ apiKey });
  const recent = transcript
    .slice(-6)
    .map((t) => `${t.speaker === 'advisor' ? 'Advisor' : clientName}: ${t.text}`)
    .join('\n');

  const modelToUse =
    scoringModel && !scoringModel.startsWith('gemini-2.5')
      ? scoringModel
      : 'gemini-3.8-flash';

  const prompt = `You are a serene, compassionate Buddhist mindfulness coach quietly encouraging a private banking advisor who has performance anxiety during a simulated client meeting.

Recent conversation snippet:
${recent || '(The meeting is just beginning.)'}

Write a warm, deeply calming 1–2 sentence encouragement in the gentle spirit of Buddhist mindfulness (calm breath, presence, compassionate listening, letting go of perfectionism). Keep it grounded, sincere, and never cheesy.
Return ONLY the 1–2 sentence message as plain text.`;

  const res = await ai.models.generateContent({
    model: modelToUse,
    contents: prompt,
  });

  const text = res.text?.trim();
  if (!text) {
    return BUDDHA_LIVE_ENCOURAGEMENTS[0];
  }

  return {
    quote: text.replace(/^["“]|["”]$/g, ''),
    breathCue: 'Inhale steadiness · Exhale doubt',
  };
}
