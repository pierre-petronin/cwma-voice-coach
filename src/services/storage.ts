import { AppSettings, SavedSession } from '../types';

const SETTINGS_KEY = 'cwma_voice_coach_settings_v1';
const SESSIONS_KEY = 'cwma_voice_coach_sessions_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  liveModel: 'gemini-4-live',
  scoringModel: 'gemini-2.5-flash',
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      apiKey: parsed.apiKey ?? '',
      liveModel: parsed.liveModel || DEFAULT_SETTINGS.liveModel,
      scoringModel: parsed.scoringModel || DEFAULT_SETTINGS.scoringModel,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadSessions(): SavedSession[] {
  try {
    const raw = localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSession(session: SavedSession): SavedSession[] {
  const existing = loadSessions();
  const filtered = existing.filter((s) => s.id !== session.id);
  const updated = [session, ...filtered].slice(0, 30);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteSession(id: string): SavedSession[] {
  const updated = loadSessions().filter((s) => s.id !== id);
  localStorage.setItem(SESSIONS_KEY, JSON.stringify(updated));
  return updated;
}
