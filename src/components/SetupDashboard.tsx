import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  Clock,
  FileUp,
  Headphones,
  History,
  KeyRound,
  Mic,
  Shield,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  CLIENT_MOODS,
  CLIENT_PERSONALITIES,
  CLIENT_SCENARIOS,
  DIFFICULTY_CONFIG,
  PRACTICE_MODES,
} from '../data/scenarios';
import { BUDDHA_OPENING_WISDOM } from '../services/buddhaCoach';
import { LotusIcon } from './BuddhaCoachCard';
import {
  ClientMood,
  ClientPersonality,
  ClientScenario,
  DifficultyLevel,
  PracticeMode,
  SavedSession,
} from '../types';

interface SetupDashboardProps {
  hasApiKey: boolean;
  onOpenSettings: () => void;
  selectedMode: PracticeMode;
  onSelectMode: (mode: PracticeMode) => void;
  selectedDifficulty: DifficultyLevel;
  onSelectDifficulty: (diff: DifficultyLevel) => void;
  selectedMood: ClientMood;
  onSelectMood: (mood: ClientMood) => void;
  selectedPersonality: ClientPersonality;
  onSelectPersonality: (personality: ClientPersonality) => void;
  customPersonaNote: string;
  onChangeCustomPersonaNote: (note: string) => void;
  selectedScenario: ClientScenario;
  onSelectScenario: (scenario: ClientScenario) => void;
  customDossierText: string;
  onChangeCustomDossier: (text: string) => void;
  customClientName: string;
  onChangeCustomClientName: (name: string) => void;
  onStartSession: () => void;
  savedSessions: SavedSession[];
  onViewSession: (session: SavedSession) => void;
  onDeleteSession: (id: string) => void;
}

export const SetupDashboard: React.FC<SetupDashboardProps> = ({
  hasApiKey,
  onOpenSettings,
  selectedMode,
  onSelectMode,
  selectedDifficulty,
  onSelectDifficulty,
  selectedMood,
  onSelectMood,
  selectedPersonality,
  onSelectPersonality,
  customPersonaNote,
  onChangeCustomPersonaNote,
  selectedScenario,
  onSelectScenario,
  customDossierText,
  onChangeCustomDossier,
  customClientName,
  onChangeCustomClientName,
  onStartSession,
  savedSessions,
  onViewSession,
  onDeleteSession,
}) => {
  const [showCustomTab, setShowCustomTab] = useState(Boolean(selectedScenario.isCustom));
  const [buddhaIdx, setBuddhaIdx] = useState(0);
  const openingWisdom = BUDDHA_OPENING_WISDOM[buddhaIdx % BUDDHA_OPENING_WISDOM.length];

  const handleSelectCustom = () => {
    setShowCustomTab(true);
    onSelectScenario({
      id: 'custom-dossier',
      name: customClientName.trim() || 'Custom Client Case',
      subtitle: 'Your LGT / Fintelligence Dossier',
      age: 'Per dossier',
      aum: 'Per dossier',
      segment: 'Private Client (Retail / HNWI)',
      voiceName: 'Charon',
      summary: customDossierText.trim() || 'Custom private banking client dossier.',
      dossierBullets: [],
      hiddenGoals: [],
      finsaTraps: [],
      sampleObjections: [],
      isCustom: true,
      customDossierText,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      onChangeCustomDossier(content);
      if (!customClientName.trim()) {
        onChangeCustomClientName(file.name.replace(/\.[^.]+$/, ''));
      }
      onSelectScenario({
        id: 'custom-dossier',
        name: customClientName.trim() || file.name.replace(/\.[^.]+$/, ''),
        subtitle: 'Your LGT / Fintelligence Dossier',
        age: 'Per dossier',
        aum: 'Per dossier',
        segment: 'Private Client (Retail / HNWI)',
        voiceName: 'Charon',
        summary: content,
        dossierBullets: [],
        hiddenGoals: [],
        finsaTraps: [],
        sampleObjections: [],
        isCustom: true,
        customDossierText: content,
      });
    };
    reader.readAsText(file);
  };

  const currentModeConfig = PRACTICE_MODES.find((m) => m.id === selectedMode)!;

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#1A2433]">
      {/* Top Header */}
      <header className="border-b border-[#E7E2D8] bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-[#1A2433] text-[#C5A467] flex items-center justify-center font-serif-display text-xl font-bold">
              C
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif-display text-xl font-semibold tracking-tight text-[#1A2433]">
                  CWMA & FinSA Voice Coach
                </span>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#F2ECE0] text-[#8C6D32]">
                  Private Banking Oral Exam
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onOpenSettings}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
              hasApiKey
                ? 'border-[#D8D2C5] bg-white text-[#1A2433] hover:bg-[#FAF8F3]'
                : 'border-[#C5A467] bg-[#FDF8EE] text-[#8C6D32] hover:bg-[#F7EEDB]'
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {hasApiKey ? 'API Key Connected' : 'Connect Gemini API Key'}
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Hero Banner */}
        <section className="rounded-3xl bg-gradient-to-br from-[#1A2433] via-[#223044] to-[#1A2433] text-white p-6 sm:p-8 shadow-lg relative overflow-hidden">
          <div className="max-w-2xl relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[#E5C98E] text-xs font-medium mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              Safe, judgment-free practice for SAQ CWMA &amp; FinSA simulations
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
              Practice your client meeting at your own pace.
            </h1>
            <p className="mt-3 text-sm sm:text-base text-[#CBD4E1] leading-relaxed">
              Start with a 5-minute gentle micro-drill using the on-screen Safety-Net Coach, or step into a full simulated client meeting with a 20-criteria SAQ Observer Scorecard at the end.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-[#AEB9C9]">
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5 text-[#E5C98E]" />
                Tip: Wear headphones for crisp voice detection
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-[#E5C98E]" />
                100% private — nothing leaves your browser except Google Gemini
              </span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left 8 cols: Configuration */}
          <div className="lg:col-span-8 space-y-8">
            {/* Step 1: Practice Mode */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-[#1A2433]">
                  1. Choose Practice Mode
                </h2>
                <span className="text-xs text-[#647082]">
                  Micro-drills are ideal for warming up
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PRACTICE_MODES.map((mode) => {
                  const active = selectedMode === mode.id;
                  return (
                    <button
                      key={mode.id}
                      onClick={() => onSelectMode(mode.id)}
                      className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[#1A2433] bg-white shadow-md ring-1 ring-[#1A2433]'
                          : 'border-[#E4DFD4] bg-white/75 hover:bg-white hover:border-[#C5A467]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#1A2433]">
                          {mode.shortLabel}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            mode.id === 'full-mock'
                              ? 'bg-[#1A2433] text-[#E5C98E]'
                              : 'bg-[#F2EFE8] text-[#526072]'
                          }`}
                        >
                          <Clock className="h-3 w-3" />
                          {mode.durationLabel}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs text-[#5B6778] leading-relaxed">
                        {mode.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 2: Client Dossier */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-[#1A2433]">
                  2. Select Client Dossier
                </h2>
                <div className="inline-flex rounded-xl bg-[#ECE7DD] p-1 text-xs font-medium">
                  <button
                    onClick={() => {
                      setShowCustomTab(false);
                      if (selectedScenario.isCustom) {
                        onSelectScenario(CLIENT_SCENARIOS[0]);
                      }
                    }}
                    className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                      !showCustomTab
                        ? 'bg-white text-[#1A2433] shadow-xs'
                        : 'text-[#5B6778] hover:text-[#1A2433]'
                    }`}
                  >
                    Built-In Cases
                  </button>
                  <button
                    onClick={handleSelectCustom}
                    className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                      showCustomTab
                        ? 'bg-white text-[#1A2433] shadow-xs'
                        : 'text-[#5B6778] hover:text-[#1A2433]'
                    }`}
                  >
                    Custom Dossier
                  </button>
                </div>
              </div>

              {!showCustomTab ? (
                <div className="grid grid-cols-1 gap-3">
                  {CLIENT_SCENARIOS.map((sc) => {
                    const active = !selectedScenario.isCustom && selectedScenario.id === sc.id;
                    return (
                      <button
                        key={sc.id}
                        onClick={() => onSelectScenario(sc)}
                        className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                          active
                            ? 'border-[#1A2433] bg-white shadow-md ring-1 ring-[#1A2433]'
                            : 'border-[#E4DFD4] bg-white/75 hover:bg-white hover:border-[#C5A467]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="font-semibold text-sm text-[#1A2433]">
                              {sc.name}
                            </span>
                            <span className="ml-2 text-xs text-[#647082]">{sc.subtitle}</span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F2ECE0] text-[#8C6D32]">
                            {sc.aum}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs text-[#526072] leading-relaxed">
                          {sc.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#1A2433] bg-white p-5 space-y-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold text-[#1A2433]">
                        Paste or Upload Your Own Case Study
                      </h3>
                      <p className="text-xs text-[#647082]">
                        Paste notes from your LGT / Fintelligence prep case — the AI will role-play this exact client.
                      </p>
                    </div>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F4F1EA] hover:bg-[#EAE4D7] text-xs font-medium text-[#1A2433] cursor-pointer transition-colors">
                      <FileUp className="h-3.5 w-3.5" />
                      Upload .txt / .md
                      <input
                        type="file"
                        accept=".txt,.md"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <input
                    type="text"
                    value={customClientName}
                    onChange={(e) => {
                      onChangeCustomClientName(e.target.value);
                      onSelectScenario({
                        ...selectedScenario,
                        id: 'custom-dossier',
                        isCustom: true,
                        name: e.target.value || 'Custom Client Case',
                        customDossierText,
                      });
                    }}
                    placeholder="Client Name (e.g., Mr. Thomas Weber)"
                    className="w-full rounded-xl border border-[#D8D2C5] px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C5A467]/50"
                  />

                  <textarea
                    rows={5}
                    value={customDossierText}
                    onChange={(e) => {
                      onChangeCustomDossier(e.target.value);
                      onSelectScenario({
                        ...selectedScenario,
                        id: 'custom-dossier',
                        isCustom: true,
                        name: customClientName || 'Custom Client Case',
                        summary: e.target.value,
                        customDossierText: e.target.value,
                      });
                    }}
                    placeholder="Paste client profile, assets, family situation, risk appetite, upcoming liquidity needs, and any specific objections or FinSA topics..."
                    className="w-full rounded-xl border border-[#D8D2C5] px-3.5 py-2.5 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#C5A467]/50"
                  />
                </div>
              )}
            </section>

            {/* Step 3: Difficulty & Anxiety Calibration */}
            <section className="space-y-3">
              <h2 className="text-2xl font-semibold text-[#1A2433]">
                3. Comfort &amp; Difficulty Level
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(['gentle', 'standard', 'tough'] as DifficultyLevel[]).map((level) => {
                  const cfg = DIFFICULTY_CONFIG[level];
                  const active = selectedDifficulty === level;
                  return (
                    <button
                      key={level}
                      onClick={() => onSelectDifficulty(level)}
                      className={`text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                        active
                          ? 'border-[#1A2433] bg-white shadow-md ring-1 ring-[#1A2433]'
                          : 'border-[#E4DFD4] bg-white/75 hover:bg-white hover:border-[#C5A467]'
                      }`}
                    >
                      <span
                        className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide ${
                          level === 'gentle'
                            ? 'bg-[#E6F4EE] text-[#226B51]'
                            : level === 'standard'
                              ? 'bg-[#EEF2F8] text-[#2B4C7E]'
                              : 'bg-[#FBECEB] text-[#9E362E]'
                        }`}
                      >
                        {cfg.badge}
                      </span>
                      <div className="mt-2 font-semibold text-sm text-[#1A2433]">
                        {cfg.label}
                      </div>
                      <p className="mt-1 text-xs text-[#5B6778] leading-relaxed">
                        {cfg.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Step 4: Investor Mood & Personality */}
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold text-[#1A2433]">
                  4. Investor Mood &amp; Personality
                </h2>
                <span className="text-xs text-[#647082]">
                  Mix &amp; match any client temperament
                </span>
              </div>

              <div className="rounded-2xl bg-white border border-[#E4DFD4] p-5 space-y-5 shadow-xs">
                {/* Mood Row */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#526072]">
                    Mood Today
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(Object.keys(CLIENT_MOODS) as ClientMood[]).map((m) => {
                      const cfg = CLIENT_MOODS[m];
                      const active = selectedMood === m;
                      return (
                        <button
                          key={m}
                          onClick={() => onSelectMood(m)}
                          title={cfg.description}
                          className={`text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-[#1A2433] bg-[#1A2433] text-white shadow-xs'
                              : 'border-[#E4DFD4] bg-[#FAF9F6] text-[#1A2433] hover:border-[#C5A467]'
                          }`}
                        >
                          <div className="text-xs font-semibold">{cfg.shortLabel}</div>
                          <div
                            className={`mt-0.5 text-[10px] leading-snug line-clamp-2 ${
                              active ? 'text-[#CBD4E1]' : 'text-[#647082]'
                            }`}
                          >
                            {cfg.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Personality Row */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wider text-[#526072]">
                    Personality Style
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {(Object.keys(CLIENT_PERSONALITIES) as ClientPersonality[]).map(
                      (p) => {
                        const cfg = CLIENT_PERSONALITIES[p];
                        const active = selectedPersonality === p;
                        return (
                          <button
                            key={p}
                            onClick={() => onSelectPersonality(p)}
                            title={cfg.description}
                            className={`text-left px-3 py-2.5 rounded-xl border transition-all cursor-pointer ${
                              active
                                ? 'border-[#1A2433] bg-[#1A2433] text-white shadow-xs'
                                : 'border-[#E4DFD4] bg-[#FAF9F6] text-[#1A2433] hover:border-[#C5A467]'
                            }`}
                          >
                            <div className="text-xs font-semibold">
                              {cfg.shortLabel}
                            </div>
                            <div
                              className={`mt-0.5 text-[10px] leading-snug line-clamp-2 ${
                                active ? 'text-[#CBD4E1]' : 'text-[#647082]'
                              }`}
                            >
                              {cfg.description}
                            </div>
                          </button>
                        );
                      }
                    )}
                  </div>
                </div>

                {/* Optional Custom Trait */}
                <div className="pt-1">
                  <label className="block text-[11px] font-medium text-[#526072] mb-1">
                    Optional custom quirk or note
                  </label>
                  <input
                    type="text"
                    value={customPersonaNote}
                    onChange={(e) => onChangeCustomPersonaNote(e.target.value)}
                    placeholder="e.g., Interrupts when hearing banking jargon, or very protective of children’s inheritance…"
                    className="w-full rounded-xl border border-[#E2DDD2] bg-[#FAF9F6] px-3.5 py-2 text-xs text-[#1A2433] focus:outline-none focus:ring-2 focus:ring-[#C5A467]/50"
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Right 4 cols: Prep Brief + Launch CTA + History */}
          <div className="lg:col-span-4 space-y-6">
            {/* Prep Brief Card */}
            <div className="rounded-2xl bg-white border border-[#E4DFD4] p-5 shadow-sm space-y-4 sticky top-24">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C6D32]">
                <BookOpen className="h-3.5 w-3.5" />
                Pre-Meeting Brief
              </div>

              <div>
                <h3 className="text-lg font-semibold text-[#1A2433]">
                  {selectedScenario.name}
                </h3>
                <p className="text-xs text-[#647082]">
                  {currentModeConfig.shortLabel} · {DIFFICULTY_CONFIG[selectedDifficulty].badge}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F2EFE8] text-[#526072]">
                    Mood: {CLIENT_MOODS[selectedMood].shortLabel}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F2EFE8] text-[#526072]">
                    Style: {CLIENT_PERSONALITIES[selectedPersonality].shortLabel}
                  </span>
                </div>
              </div>

              {!selectedScenario.isCustom && selectedScenario.dossierBullets.length > 0 && (
                <ul className="space-y-2 text-xs text-[#3D4B5E]">
                  {selectedScenario.dossierBullets.map((b, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="text-[#C5A467] font-bold">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              {selectedScenario.isCustom && (
                <p className="text-xs text-[#526072] leading-relaxed line-clamp-5">
                  {customDossierText.trim() ||
                    'Add your case study notes on the left before starting.'}
                </p>
              )}

              <div className="pt-2 border-t border-[#EFECE4]">
                <button
                  onClick={onStartSession}
                  disabled={selectedScenario.isCustom && !customDossierText.trim()}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#1A2433] hover:bg-[#263448] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Mic className="h-4 w-4 text-[#E5C98E]" />
                  {hasApiKey ? 'Enter Meeting Room' : 'Connect API Key & Start'}
                </button>
                <p className="mt-2 text-[11px] text-center text-[#647082]">
                  Safety-Net Coach &amp; Bridge Phrases available inside
                </p>
              </div>
            </div>

            {/* Pre-Session Grounding from Buddha Coach */}
            <div className="rounded-2xl bg-gradient-to-br from-[#FCF8EE] to-[#F5ECDA] border border-[#E3CFA4] p-5 shadow-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#856426]">
                  <LotusIcon className="h-4 w-4" />
                  Buddha Coach · Before You Begin
                </div>
                <button
                  onClick={() => setBuddhaIdx((i) => i + 1)}
                  className="text-[11px] font-medium text-[#856426] hover:underline cursor-pointer"
                >
                  Another
                </button>
              </div>
              <p className="font-serif-display text-base italic text-[#2B2418] leading-snug">
                “{openingWisdom.quote}”
              </p>
              <p className="text-[11px] text-[#7D6538]">{openingWisdom.breathCue}</p>
            </div>

            {/* Session History */}
            <div className="rounded-2xl bg-white border border-[#E4DFD4] p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#526072]">
                  <History className="h-3.5 w-3.5" />
                  Recent Practice ({savedSessions.length})
                </div>
              </div>

              {savedSessions.length === 0 ? (
                <p className="text-xs text-[#7B8797] py-2">
                  Your completed meetings and Observer Scorecards will appear here so you can track your confidence over time.
                </p>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {savedSessions.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#EFECE4] hover:border-[#C5A467] bg-[#FAF9F6] transition-colors"
                    >
                      <button
                        onClick={() => onViewSession(s)}
                        className="text-left flex-1 min-w-0 cursor-pointer"
                      >
                        <div className="text-xs font-semibold text-[#1A2433] truncate">
                          {s.scenarioName}
                        </div>
                        <div className="text-[11px] text-[#647082] truncate">
                          {s.modeLabel} · {new Date(s.dateIso).toLocaleDateString()}
                        </div>
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {s.scorecard && (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              s.scorecard.passed
                                ? 'bg-[#E6F4EE] text-[#226B51]'
                                : 'bg-[#FDF3E3] text-[#9A6316]'
                            }`}
                          >
                            <Award className="h-3 w-3" />
                            {s.scorecard.overallPercentage}%
                          </span>
                        )}
                        <button
                          onClick={() => onDeleteSession(s.id)}
                          className="p-1 text-[#8D99A8] hover:text-[#B9382C] cursor-pointer"
                          aria-label="Delete session"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer note */}
        <footer className="pt-4 pb-8 text-center text-xs text-[#7B8797] flex items-center justify-center gap-2">
          <UserCheck className="h-3.5 w-3.5" />
          Built for SAQ CWMA &amp; FinSA oral simulation practice — runs 100% client-side.
        </footer>
      </main>
    </div>
  );
};
