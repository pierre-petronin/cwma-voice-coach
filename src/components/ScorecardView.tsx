import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  MessageSquareQuote,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import { BUDDHA_SCORECARD_BLESSINGS } from '../services/buddhaCoach';
import { ObserverScorecard, SavedSession } from '../types';
import { LotusIcon } from './BuddhaCoachCard';

interface ScorecardViewProps {
  session: SavedSession;
  isLoading: boolean;
  error: string | null;
  onBackToSetup: () => void;
  onPracticeAgain: () => void;
  onRetryScoring: () => void;
}

export const ScorecardView: React.FC<ScorecardViewProps> = ({
  session,
  isLoading,
  error,
  onBackToSetup,
  onPracticeAgain,
  onRetryScoring,
}) => {
  const [expandedPillar, setExpandedPillar] = useState<string | null>(null);
  const [showTranscript, setShowTranscript] = useState(false);

  const scorecard: ObserverScorecard | undefined = session.scorecard;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1A2433]">
      <header className="h-16 bg-white border-b border-[#E5E0D5] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
        <button
          onClick={onBackToSetup}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#526072] hover:text-[#1A2433] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Dashboard
        </button>

        <div className="text-xs text-[#647082] hidden sm:block">
          {session.scenarioName} · {session.modeLabel}
        </div>

        <button
          onClick={onPracticeAgain}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A2433] text-white text-xs font-medium hover:bg-[#263448] transition-colors cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 text-[#E5C98E]" />
          Practice Again
        </button>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {isLoading && (
          <div className="rounded-3xl bg-white border border-[#E5E0D5] p-12 text-center space-y-4 shadow-sm">
            <div className="h-14 w-14 rounded-2xl bg-[#1A2433] text-[#E5C98E] flex items-center justify-center mx-auto animate-gentle-pulse">
              <Award className="h-7 w-7" />
            </div>
            <h2 className="text-2xl font-semibold text-[#1A2433]">
              The Silent Observer is preparing your SAQ Scorecard…
            </h2>
            <p className="text-sm text-[#5B6778] max-w-md mx-auto">
              Reviewing your conversation across all 20 CWMA &amp; FinSA criteria, noting your strengths and concrete phrasing upgrades.
            </p>
          </div>
        )}

        {!isLoading && error && (
          <div className="rounded-3xl bg-white border border-[#F0CBC8] p-8 text-center space-y-4">
            <ShieldAlert className="h-8 w-8 text-[#9E362E] mx-auto" />
            <h2 className="text-xl font-semibold text-[#1A2433]">
              Could not generate scorecard
            </h2>
            <p className="text-xs text-[#5B6778] max-w-md mx-auto">{error}</p>
            <button
              onClick={onRetryScoring}
              className="px-5 py-2.5 rounded-xl bg-[#1A2433] text-white text-xs font-medium cursor-pointer"
            >
              Retry Scoring
            </button>
          </div>
        )}

        {!isLoading && !error && scorecard && (
          <>
            {/* Top Score Hero */}
            <section className="rounded-3xl bg-white border border-[#E5E0D5] p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-6">
              <div
                className={`h-28 w-28 rounded-full flex flex-col items-center justify-center shrink-0 border-4 ${
                  scorecard.passed
                    ? 'border-[#2B8A68] bg-[#F2FAF6] text-[#1F6B50]'
                    : 'border-[#D69E2E] bg-[#FDF9EE] text-[#9A6316]'
                }`}
              >
                <span className="text-3xl font-bold tracking-tight">
                  {scorecard.totalPoints ?? scorecard.overallPercentage}
                  <span className="text-sm font-medium opacity-75">/100</span>
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider">
                  {scorecard.passed ? 'SAQ Pass' : 'Target: 70+'}
                </span>
              </div>

              <div className="space-y-2 text-center sm:text-left">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#F2ECE0] text-[#8C6D32]">
                    <Sparkles className="h-3 w-3" />
                    Fitch Learning / SAQ CWMA Grid (25 Criteria · 70% Pass)
                  </span>
                  {typeof session.advisorTalkPct === 'number' && (
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                        session.advisorTalkPct > 60
                          ? 'bg-[#FDF3E3] text-[#9A6316]'
                          : 'bg-[#E6F4EE] text-[#226B51]'
                      }`}
                    >
                      Talk Balance: You {session.advisorTalkPct}% · Client {100 - session.advisorTalkPct}%
                    </span>
                  )}
                </div>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#1A2433]">
                  {scorecard.passed
                    ? 'Strong, exam-ready advisory performance!'
                    : 'Great practice run — here is your roadmap to 70%+'}
                </h1>
                <p className="text-sm text-[#4A5568] leading-relaxed">
                  {scorecard.encouragingSummary}
                </p>
              </div>
            </section>

            {/* Gentle Note from Buddha Coach */}
            <section className="rounded-2xl bg-gradient-to-r from-[#FCF8EE] to-[#F5ECDA] border border-[#E3CFA4] p-4 sm:p-5 flex items-start gap-3.5 shadow-xs">
              <div className="h-9 w-9 rounded-full bg-[#C5A467]/20 border border-[#C5A467]/40 text-[#856426] flex items-center justify-center shrink-0 mt-0.5">
                <LotusIcon className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#856426]">
                  Note from Buddha Coach
                </div>
                <p className="font-serif-display text-lg italic text-[#2B2418] leading-snug">
                  “{scorecard.passed ? BUDDHA_SCORECARD_BLESSINGS.passed : BUDDHA_SCORECARD_BLESSINGS.growing}”
                </p>
              </div>
            </section>

            {/* FinSA Compliance Strip */}
            <section className="rounded-2xl bg-white border border-[#E5E0D5] p-5 shadow-xs space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#526072]">
                <ShieldCheck className="h-4 w-4 text-[#2B6B57]" />
                FinSA Regulatory Checklist
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {[
                  {
                    label: 'Segmentation',
                    hit: scorecard.finsaChecklistHit.segmentation,
                  },
                  {
                    label: 'Fees & Conflicts',
                    hit: scorecard.finsaChecklistHit.costAndConflictDisclosure,
                  },
                  {
                    label: 'Risk Profile',
                    hit: scorecard.finsaChecklistHit.riskCapacityAndTolerance,
                  },
                  {
                    label: 'Suitability',
                    hit: scorecard.finsaChecklistHit.suitabilityCheck,
                  },
                  {
                    label: 'Documentation',
                    hit: scorecard.finsaChecklistHit.documentationMentioned,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium ${
                      item.hit
                        ? 'border-[#C7E5D9] bg-[#F2FAF6] text-[#226B51]'
                        : 'border-[#F0E2C8] bg-[#FDF9F0] text-[#8C6D32]'
                    }`}
                  >
                    {item.hit ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 shrink-0 opacity-70" />
                    )}
                    <span className="truncate">{item.label}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Strengths & Top Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <section className="rounded-2xl bg-white border border-[#E5E0D5] p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#226B51]">
                  <CheckCircle2 className="h-4 w-4" />
                  What You Did Well
                </div>
                <ul className="space-y-2.5 text-sm text-[#2D3748]">
                  {scorecard.strengths.map((s, i) => (
                    <li key={i} className="flex gap-2.5 leading-relaxed">
                      <span className="text-[#2B8A68] font-bold">•</span>
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl bg-white border border-[#E5E0D5] p-5 shadow-xs space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C6D32]">
                  <Target className="h-4 w-4" />
                  Top 3 Focus Areas for Next Run
                </div>
                <ul className="space-y-2.5 text-sm text-[#2D3748]">
                  {scorecard.topImprovements.map((imp, i) => (
                    <li key={i} className="flex gap-2.5 leading-relaxed">
                      <span className="text-[#C5A467] font-bold">{i + 1}.</span>
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* Phrasing Upgrades */}
            {scorecard.phrasingUpgrades.length > 0 && (
              <section className="rounded-2xl bg-white border border-[#E5E0D5] p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#526072]">
                  <MessageSquareQuote className="h-4 w-4 text-[#8C6D32]" />
                  CWMA Phrasing Upgrades
                </div>
                <div className="space-y-4">
                  {scorecard.phrasingUpgrades.map((up, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#EFECE4] bg-[#FAF9F6] p-4 space-y-2"
                    >
                      <div className="text-xs text-[#647082]">
                        <span className="font-semibold text-[#1A2433]">What you said: </span>
                        “{up.whatYouSaid}”
                      </div>
                      <div className="text-xs text-[#1F6B50] bg-[#F2FAF6] border border-[#D4ECDF] rounded-lg p-2.5">
                        <span className="font-semibold">Stronger CWMA phrasing: </span>
                        “{up.strongerAlternative}”
                      </div>
                      <div className="text-xs text-[#526072]">{up.whyItWorks}</div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 20-Criteria Rubric Breakdown */}
            <section className="rounded-2xl bg-white border border-[#E5E0D5] p-6 shadow-xs space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-[#1A2433]">
                  25-Criteria SAQ CWMA Evaluation Grid (1–4 Scale)
                </h2>
                <p className="text-xs text-[#647082]">
                  Click any of the 6 official dimensions to inspect individual examiner scores (1–4) and feedback.
                </p>
              </div>

              <div className="space-y-3">
                {scorecard.pillars.map((pillar) => {
                  const isOpen = expandedPillar === pillar.pillar;
                  return (
                    <div
                      key={pillar.pillar}
                      className="rounded-xl border border-[#E7E2D8] overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setExpandedPillar(isOpen ? null : pillar.pillar)
                        }
                        className="w-full px-4 py-3.5 bg-[#FAF9F6] hover:bg-[#F3F0E8] flex items-center justify-between gap-4 cursor-pointer transition-colors"
                      >
                        <span className="text-sm font-semibold text-[#1A2433] text-left">
                          {pillar.pillar}
                          {pillar.weightLabel && (
                            <span className="ml-2 text-[11px] font-normal text-[#647082]">
                              ({pillar.weightLabel})
                            </span>
                          )}
                        </span>
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="w-24 h-2 rounded-full bg-[#E5E0D5] overflow-hidden hidden sm:block">
                            <div
                              className={`h-full rounded-full ${
                                pillar.percentage >= 70
                                  ? 'bg-[#2B8A68]'
                                  : 'bg-[#C5A467]'
                              }`}
                              style={{ width: `${Math.min(100, pillar.percentage)}%` }}
                            />
                          </div>
                          <span className="text-xs font-bold text-[#1A2433] w-10 text-right">
                            {pillar.percentage}%
                          </span>
                          {isOpen ? (
                            <ChevronUp className="h-4 w-4 text-[#647082]" />
                          ) : (
                            <ChevronDown className="h-4 w-4 text-[#647082]" />
                          )}
                        </div>
                      </button>

                      {isOpen && (
                        <div className="divide-y divide-[#EFECE4] bg-white">
                          {pillar.criteria.map((c, idx) => (
                            <div
                              key={idx}
                              className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="space-y-0.5">
                                <div className="text-xs font-semibold text-[#1A2433]">
                                  {c.criterion}
                                </div>
                                <div className="text-xs text-[#5B6778]">
                                  {c.observation}
                                </div>
                              </div>
                              <span
                                className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-bold shrink-0 ${
                                  c.score >= 3
                                    ? 'bg-[#E6F4EE] text-[#226B51]'
                                    : c.score === 2
                                      ? 'bg-[#FDF3E3] text-[#9A6316]'
                                      : 'bg-[#FBECEB] text-[#9E362E]'
                                }`}
                              >
                                {c.score} / 4
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {/* Transcript Review */}
        <section className="rounded-2xl bg-white border border-[#E5E0D5] overflow-hidden shadow-xs">
          <button
            onClick={() => setShowTranscript((v) => !v)}
            className="w-full px-5 py-3.5 flex items-center justify-between text-xs font-semibold text-[#526072] hover:bg-[#FAF9F6] cursor-pointer"
          >
            <span>Session Transcript ({session.transcript.length} turns)</span>
            {showTranscript ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>

          {showTranscript && (
            <div className="border-t border-[#EFECE4] p-5 space-y-3 bg-[#FAF9F6] max-h-96 overflow-y-auto">
              {session.transcript.length === 0 ? (
                <p className="text-xs text-[#7B8797]">No transcript recorded.</p>
              ) : (
                session.transcript.map((t) => (
                  <div key={t.id} className="text-xs leading-relaxed">
                    <span className="font-semibold text-[#1A2433]">
                      {t.speaker === 'advisor' ? 'You: ' : `${session.scenarioName}: `}
                    </span>
                    <span className="text-[#4A5568]">{t.text}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
