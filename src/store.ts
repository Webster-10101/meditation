import { createContext, useContext } from 'react';
import type { AppState, AppAction } from './types';
import { DEFAULT_SETTINGS } from './data/defaults';

const STORAGE_KEY = 'bells-state-v1';

export const initialState: AppState = {
  view: 'home',
  settings: DEFAULT_SETTINGS,
  history: [],
  lastDurationSec: null,
  lastCompleted: false,
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'NAVIGATE':
      return { ...state, view: action.view };

    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.patch } };

    case 'RECORD_SESSION':
      return {
        ...state,
        view: 'complete',
        lastDurationSec: action.record.durationSec,
        lastCompleted: action.record.completed,
        history: [action.record, ...state.history].slice(0, 365),
      };

    case 'HYDRATE':
      return {
        ...state,
        ...action.state,
        // Merge settings so new fields fall back to defaults.
        settings: { ...DEFAULT_SETTINGS, ...(action.state.settings ?? {}) },
        view: 'home',
      };

    default:
      return state;
  }
}

export function saveToStorage(state: AppState) {
  try {
    const { settings, history } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, history }));
  } catch {
    // Storage full or unavailable — fail silently.
  }
}

export function loadFromStorage(): Partial<AppState> | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

export const AppContext = createContext<AppContextValue>({
  state: initialState,
  dispatch: () => {},
});

export function useApp() {
  return useContext(AppContext);
}
