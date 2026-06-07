export type SoundType = 'bell' | 'bowl' | 'chime';

export type View = 'home' | 'session' | 'complete' | 'settings' | 'tracker';

export interface Settings {
  settleSec: number;
  firstIntervalSec: number; // fixed gap after the opening check-in bell
  minIntervalSec: number;
  maxIntervalSec: number;
  minTotalSec: number;
  maxTotalSec: number;
  showPrompts: boolean;
  readAloud: boolean;
  haptics: boolean;
  volume: number; // 0..1
  bellVoice: SoundType; // the interval bell
}

export interface SessionRecord {
  id: string;
  startedAt: string; // ISO
  durationSec: number;
  completed: boolean; // false if ended early
}

export interface AppState {
  view: View;
  settings: Settings;
  history: SessionRecord[];
  lastDurationSec: number | null; // surfaced on the complete screen
  lastCompleted: boolean;
}

export type AppAction =
  | { type: 'NAVIGATE'; view: View }
  | { type: 'UPDATE_SETTINGS'; patch: Partial<Settings> }
  | { type: 'RECORD_SESSION'; record: SessionRecord }
  | { type: 'HYDRATE'; state: Partial<AppState> };

/** The prompt arc: ordered intro, then a random pool, then a closing line. */
export interface PromptArc {
  intro: string[];
  pool: string[];
  closing: string;
}
