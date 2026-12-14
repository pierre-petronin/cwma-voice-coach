import React, { useEffect, useState } from 'react';
import { LiveMeetingRoom } from './components/LiveMeetingRoom';
import { ScorecardView } from './components/ScorecardView';
import { SettingsModal } from './components/SettingsModal';
import { SetupDashboard } from './components/SetupDashboard';
import { CLIENT_SCENARIOS, PRACTICE_MODES } from './data/scenarios';
import { generateObserverScorecard } from './services/observerScorer';
import {
  consumeMagicKeyFromHash,
  deleteSession,
  loadSessions,
  loadSettings,
  saveSession,
  saveSettings,
} from './services/storage';
import {
  AppSettings,
  ClientMood,
  ClientPersonality,
  ClientScenario,
  DifficultyLevel,
  PracticeMode,
  SavedSession,
  TranscriptEntry,
} from './types';

type Screen = 'setup' | 'meeting' | 'scorecard';

export function App() {
  const [magicBanner, setMagicBanner] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(() => {
    const imported = consumeMagicKeyFromHash();
    if (imported) {
      window.setTimeout(() => setMagicBanner(true), 0);
    }
    return loadSettings();
  });
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    if (!magicBanner) return;
    const t = window.setTimeout(() => setMagicBanner(false), 5000);
    return () => window.clearTimeout(t);
  }, [magicBanner]);

  const [screen, setScreen] = useState<Screen>('setup');
  const [selectedMode, setSelectedMode] = useState<PracticeMode>('drill-intro-positioning');
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel>('gentle');
  const [selectedMood, setSelectedMood] = useState<ClientMood>('warm');
  const [selectedPersonality, setSelectedPersonality] = useState<ClientPersonality>('collaborative');
  const [customPersonaNote, setCustomPersonaNote] = useState('');
  const [selectedScenario, setSelectedScenario] = useState<ClientScenario>(CLIENT_SCENARIOS[0]);
  const [customClientName, setCustomClientName] = useState('');
  const [customDossierText, setCustomDossierText] = useState('');

  const [savedSessions, setSavedSessions] = useState<SavedSession[]>(() => loadSessions());
  const [activeSession, setActiveSession] = useState<SavedSession | null>(null);
  const [isScoring, setIsScoring] = useState(false);
  const [scoringError, setScoringError] = useState<string | null>(null);

  const currentModeConfig = PRACTICE_MODES.find((m) => m.id === selectedMode)!;

  const handleSaveSettings = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const handleStartSession = () => {
    if (!settings.apiKey.trim()) {
      setShowSettings(true);
      return;
    }
    setScreen('meeting');
  };

  const runScoring = async (session: SavedSession) => {
    setIsScoring(true);
    setScoringError(null);
    try {
      const scorecard = await generateObserverScorecard({
        apiKey: settings.apiKey,
        scoringModel: settings.scoringModel,
        scenario: selectedScenario,
        mode: currentModeConfig,
        difficulty: session.difficulty,
        advisorTalkPct: session.advisorTalkPct,
        transcript: session.transcript,
      });
      const completed: SavedSession = { ...session, scorecard };
      setActiveSession(completed);
      setSavedSessions(saveSession(completed));
    } catch (err) {
      setScoringError(
        err instanceof Error
          ? err.message
          : 'Failed to generate Observer Scorecard.'
      );
    } finally {
      setIsScoring(false);
    }
  };

  const handleEndSession = (
    transcript: TranscriptEntry[],
    durationSeconds: number,
    advisorTalkPct?: number
  ) => {
    const draftSession: SavedSession = {
      id: `session-${Date.now()}`,
      dateIso: new Date().toISOString(),
      scenarioName: selectedScenario.name,
      modeLabel: currentModeConfig.shortLabel,
      difficulty: selectedDifficulty,
      mood: selectedMood,
      personality: selectedPersonality,
      durationSeconds,
      advisorTalkPct,
      transcript,
    };
    setActiveSession(draftSession);
    setSavedSessions(saveSession(draftSession));
    setScreen('scorecard');

    if (transcript.length > 0 && settings.apiKey.trim()) {
      void runScoring(draftSession);
    } else {
      setScoringError(
        'The meeting ended before any conversation was transcribed. Try a quick 1–2 minute exchange so the Observer can score you!'
      );
    }
  };

  return (
    <>
      {magicBanner && (
        <div className="fixed bottom-5 right-5 z-50 rounded-2xl bg-[#1A2433] text-white px-4 py-3 text-xs font-medium shadow-xl border border-[#C5A467]/40">
          Voice Coach connected — you&apos;re all set to practice!
        </div>
      )}

      {screen === 'setup' && (
        <SetupDashboard
          hasApiKey={Boolean(settings.apiKey.trim())}
          onOpenSettings={() => setShowSettings(true)}
          selectedMode={selectedMode}
          onSelectMode={setSelectedMode}
          selectedDifficulty={selectedDifficulty}
          onSelectDifficulty={setSelectedDifficulty}
          selectedMood={selectedMood}
          onSelectMood={setSelectedMood}
          selectedPersonality={selectedPersonality}
          onSelectPersonality={setSelectedPersonality}
          customPersonaNote={customPersonaNote}
          onChangeCustomPersonaNote={setCustomPersonaNote}
          selectedScenario={selectedScenario}
          onSelectScenario={setSelectedScenario}
          customDossierText={customDossierText}
          onChangeCustomDossier={setCustomDossierText}
          customClientName={customClientName}
          onChangeCustomClientName={setCustomClientName}
          onStartSession={handleStartSession}
          savedSessions={savedSessions}
          onViewSession={(s) => {
            setActiveSession(s);
            setScoringError(null);
            setIsScoring(false);
            setScreen('scorecard');
          }}
          onDeleteSession={(id) => setSavedSessions(deleteSession(id))}
        />
      )}

      {screen === 'meeting' && (
        <LiveMeetingRoom
          settings={settings}
          scenario={selectedScenario}
          mode={currentModeConfig}
          difficulty={selectedDifficulty}
          mood={selectedMood}
          personality={selectedPersonality}
          customPersonaNote={customPersonaNote}
          onEndSession={handleEndSession}
          onCancel={() => setScreen('setup')}
        />
      )}

      {screen === 'scorecard' && activeSession && (
        <ScorecardView
          session={activeSession}
          isLoading={isScoring}
          error={scoringError}
          onBackToSetup={() => setScreen('setup')}
          onPracticeAgain={() => setScreen('meeting')}
          onRetryScoring={() => void runScoring(activeSession)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={handleSaveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}
    </>
  );
}

export default App;
