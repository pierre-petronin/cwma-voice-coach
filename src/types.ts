export type PracticeMode =
  | 'full-mock'
  | 'drill-intro-positioning'
  | 'drill-profiling'
  | 'drill-proposal-saa'
  | 'drill-negotiation-papac'
  | 'drill-closing-crosssell';

export type DifficultyLevel = 'gentle' | 'standard' | 'tough';

export type ClientMood =
  | 'warm'
  | 'neutral'
  | 'impatient'
  | 'skeptical'
  | 'anxious';

export type ClientPersonality =
  | 'collaborative'
  | 'analytical'
  | 'emotional'
  | 'dominant'
  | 'reserved';

export interface ClientScenario {
  id: string;
  name: string;
  subtitle: string;
  age: string;
  aum: string;
  segment: 'Private Client (Retail / HNWI)' | 'Professional Client (Opting-out Candidate)';
  voiceName: string;
  summary: string;
  dossierBullets: string[];
  hiddenGoals: string[];
  finsaTraps: string[];
  sampleObjections: string[];
  isCustom?: boolean;
  customDossierText?: string;
}

export interface PracticeModeConfig {
  id: PracticeMode;
  label: string;
  shortLabel: string;
  durationLabel: string;
  targetMinutes: number;
  description: string;
  focusPhaseIndex?: number; // 0..5 for drills
  openingContext: string;
}

export interface AdvisoryPhase {
  id: string;
  index: number;
  title: string;
  weightLabel: string;
  timeGuide: string;
  goal: string;
  checklist: string[];
  bridgePhrases: string[];
}

export interface TranscriptEntry {
  id: string;
  speaker: 'advisor' | 'client';
  text: string;
  timestamp: number;
}

export interface RubricCriterionScore {
  criterion: string;
  score: number; // 1 to 4 (official SAQ CWMA scale)
  observation: string;
}

export interface RubricPillarScore {
  pillar: string;
  weightLabel: string;
  percentage: number;
  criteria: RubricCriterionScore[];
}

export interface PhrasingUpgrade {
  whatYouSaid: string;
  strongerAlternative: string;
  whyItWorks: string;
}

export interface ObserverScorecard {
  overallPercentage: number;
  totalPoints: number; // out of 100 (25 criteria x 4 pts)
  maxPoints: number;
  passed: boolean; // >= 70% SAQ threshold
  encouragingSummary: string;
  pillars: RubricPillarScore[];
  strengths: string[];
  topImprovements: string[];
  phrasingUpgrades: PhrasingUpgrade[];
  finsaChecklistHit: {
    segmentation: boolean;
    costAndConflictDisclosure: boolean;
    riskCapacityAndTolerance: boolean;
    suitabilityCheck: boolean;
    documentationMentioned: boolean;
  };
}

export interface SavedSession {
  id: string;
  dateIso: string;
  scenarioName: string;
  modeLabel: string;
  difficulty: DifficultyLevel;
  mood?: ClientMood;
  personality?: ClientPersonality;
  durationSeconds: number;
  advisorTalkPct?: number;
  transcript: TranscriptEntry[];
  scorecard?: ObserverScorecard;
}

export interface AppSettings {
  apiKey: string;
  liveModel: string;
  scoringModel: string;
}
