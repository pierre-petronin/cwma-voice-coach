import React, { useState } from 'react';
import { RefreshCw, Sparkles, Wind, X } from 'lucide-react';
import {
  BUDDHA_LIVE_ENCOURAGEMENTS,
  BUDDHA_OPENING_WISDOM,
  BUDDHA_TALK_BALANCE_NUDGE,
  BuddhaMessage,
  generatePersonalizedBuddhaNote,
} from '../services/buddhaCoach';
import { TranscriptEntry } from '../types';

export const LotusIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 3c2.2 3.1 3.3 6 3.3 8.8 0 2.5-1.5 4.4-3.3 5.2-1.8-.8-3.3-2.7-3.3-5.2C8.7 9 9.8 6.1 12 3Z" />
    <path d="M8.8 11.4C6.5 9.8 4.4 9.5 3 10.2c.6 3.2 2.9 5.9 6.3 6.6" />
    <path d="M15.2 11.4c2.3-1.6 4.4-1.9 5.8-1.2-.6 3.2-2.9 5.9-6.3 6.6" />
    <path d="M4.5 18.5c2.2 1.5 4.8 2 7.5 2s5.3-.5 7.5-2" />
  </svg>
);

interface BuddhaCoachCardProps {
  apiKey: string;
  scoringModel: string;
  clientName: string;
  transcript: TranscriptEntry[];
  advisorTalkPct: number | null;
  onClose?: () => void;
  compact?: boolean;
}

export const BuddhaCoachCard: React.FC<BuddhaCoachCardProps> = ({
  apiKey,
  scoringModel,
  clientName,
  transcript,
  advisorTalkPct,
  onClose,
  compact = false,
}) => {
  const [messageIndex, setMessageIndex] = useState(0);
  const [customMessage, setCustomMessage] = useState<BuddhaMessage | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showBreathGuide, setShowBreathGuide] = useState(false);

  const isTalkingTooMuch = advisorTalkPct !== null && advisorTalkPct > 60;

  const activeMessage: BuddhaMessage = customMessage
    ? customMessage
    : isTalkingTooMuch
      ? BUDDHA_TALK_BALANCE_NUDGE
      : transcript.length === 0
        ? BUDDHA_OPENING_WISDOM[messageIndex % BUDDHA_OPENING_WISDOM.length]
        : BUDDHA_LIVE_ENCOURAGEMENTS[messageIndex % BUDDHA_LIVE_ENCOURAGEMENTS.length];

  const handleNextWisdom = () => {
    setCustomMessage(null);
    setMessageIndex((i) => i + 1);
  };

  const handleAskBuddhaLive = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const note = await generatePersonalizedBuddhaNote({
        apiKey,
        scoringModel,
        transcript,
        clientName,
      });
      setCustomMessage(note);
    } catch {
      handleNextWisdom();
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div
      className={`rounded-2xl bg-gradient-to-br from-[#FCF8EE] via-[#FAF4E4] to-[#F5ECDA] border border-[#E3CFA4] shadow-xs relative overflow-hidden ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-full bg-[#C5A467]/20 border border-[#C5A467]/40 text-[#856426] flex items-center justify-center shrink-0">
            <LotusIcon className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[#856426]">
              Buddha Coach
            </div>
            <div className="text-[11px] text-[#7A6A4E]">
              Quiet presence &amp; steady breath
            </div>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#8A7755] hover:bg-[#EFE4CC] transition-colors cursor-pointer"
            aria-label="Hide Buddha Coach"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <blockquote className="mt-3.5 font-serif-display text-lg sm:text-xl leading-snug text-[#2B2418] italic">
        “{activeMessage.quote}”
      </blockquote>

      <div className="mt-2.5 flex items-center gap-2 text-[11px] font-medium text-[#7D6538]">
        <Wind className="h-3.5 w-3.5 shrink-0 text-[#B08D4A]" />
        <span>{activeMessage.breathCue}</span>
      </div>

      {showBreathGuide && (
        <div className="mt-3.5 rounded-xl bg-white/75 border border-[#E7D8B6] p-3.5 flex items-center gap-3.5">
          <div className="h-11 w-11 rounded-full bg-gradient-to-br from-[#D8BC82] to-[#B4904B] text-white flex items-center justify-center shrink-0 animate-breath shadow-xs">
            <LotusIcon className="h-5 w-5" />
          </div>
          <div className="text-xs text-[#4C4130] leading-relaxed">
            <div className="font-semibold text-[#2B2418]">Follow the lotus circle</div>
            Breathe in gently as it expands (4s), and exhale softly as it rests (4s).
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleNextWisdom}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 hover:bg-white border border-[#E3CFA4] text-[11px] font-medium text-[#6B5224] transition-colors cursor-pointer"
        >
          <RefreshCw className="h-3 w-3" />
          New Encouragement
        </button>

        <button
          type="button"
          onClick={() => void handleAskBuddhaLive()}
          disabled={isGenerating}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#856426] hover:bg-[#6E521E] disabled:opacity-60 text-[11px] font-medium text-white transition-colors cursor-pointer"
        >
          <Sparkles className="h-3 w-3 text-[#F5DFAF]" />
          {isGenerating ? 'Reflecting…' : 'Encourage Me Now'}
        </button>

        <button
          type="button"
          onClick={() => setShowBreathGuide((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/60 hover:bg-white border border-[#E3CFA4]/70 text-[11px] font-medium text-[#6B5224] transition-colors cursor-pointer"
        >
          <Wind className="h-3 w-3" />
          {showBreathGuide ? 'Hide Breath' : 'Breathe'}
        </button>
      </div>
    </div>
  );
};
