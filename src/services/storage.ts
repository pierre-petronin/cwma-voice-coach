import { AppSettings, SavedSession } from '../types';

const SETTINGS_KEY = 'cwma_voice_coach_settings_v1';
const SESSIONS_KEY = 'cwma_voice_coach_sessions_v1';

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  liveModel: 'gemini-4-live',
  scoringModel: 'gemini-3.8-flash',
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const rawScoring = parsed.scoringModel || DEFAULT_SETTINGS.scoringModel;
    // Auto-migrate deprecated 2.5 scoring models to gemini-3.8-flash
    const scoringModel = rawScoring.startsWith('gemini-2.5')
      ? 'gemini-3.8-flash'
      : rawScoring;
    return {
      apiKey: parsed.apiKey ?? '',
      liveModel: parsed.liveModel || DEFAULT_SETTINGS.liveModel,
      scoringModel,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

/**
 * Reads `#key=...` from the URL hash (never sent to any server),
 * saves it to localStorage, and immediately strips it from the URL bar.
 * Returns true if a magic key was imported.
 */
export function consumeMagicKeyFromHash(): boolean {
  try {
    const rawHash = window.location.hash.replace(/^#/, '');
    if (!rawHash) return false;
    const params = new URLSearchParams(rawHash);
    const key = params.get('key')?.trim();
    if (!key) return false;

    const current = loadSettings();
    saveSettings({ ...current, apiKey: key });

    // Strip the hash immediately so the key is not left in the address bar or browser history
    window.history.replaceState(
      null,
      '',
      window.location.pathname + window.location.search
    );
    return true;
  } catch {
    return false;
  }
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
