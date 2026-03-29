import { createContext, useContext } from 'react';
import type { AppState, AppAction, ActiveSession } from './types';
import { builtInTemplates } from './data/templates';

const STORAGE_KEY = 'meditation-state';

export const initialState: AppState = {
  view: 'home',
  customTemplates: [],
  sessionHistory: [],
  lastTemplateId: null,
  editingTemplateId: null,
  activeSession: null,
  lastCompletedSession: null,
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'NAVIGATE':
      return { ...state, view: action.view };

    case 'START_SESSION': {
      const now = Date.now();
      const session: ActiveSession = {
        templateId: action.template.id,
        template: action.template,
        currentSegmentIndex: 0,
        segmentStartedAt: now,
        sessionStartedAt: now,
        elapsedInSegment: 0,
        totalElapsed: 0,
        isPaused: false,
        pausedAt: null,
        isComplete: false,
      };
      return {
        ...state,
        view: 'session',
        activeSession: session,
        lastTemplateId: action.template.id,
      };
    }

    case 'TICK': {
      if (!state.activeSession || state.activeSession.isPaused) return state;
      const s = state.activeSession;
      const segment = s.template.segments[s.currentSegmentIndex];
      const elapsedInSegment = (action.now - s.segmentStartedAt) / 1000;
      const totalElapsed = (action.now - s.sessionStartedAt) / 1000;

      if (elapsedInSegment >= segment.duration) {
        // Check if this is the last segment
        if (s.currentSegmentIndex >= s.template.segments.length - 1) {
          return {
            ...state,
            activeSession: { ...s, elapsedInSegment: segment.duration, totalElapsed, isComplete: true },
          };
        }
        // Auto-advance to next segment
        return {
          ...state,
          activeSession: {
            ...s,
            currentSegmentIndex: s.currentSegmentIndex + 1,
            segmentStartedAt: action.now,
            elapsedInSegment: 0,
            totalElapsed,
          },
        };
      }

      return {
        ...state,
        activeSession: { ...s, elapsedInSegment, totalElapsed },
      };
    }

    case 'NEXT_SEGMENT': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      if (s.currentSegmentIndex >= s.template.segments.length - 1) {
        return {
          ...state,
          activeSession: { ...s, isComplete: true },
        };
      }
      return {
        ...state,
        activeSession: {
          ...s,
          currentSegmentIndex: s.currentSegmentIndex + 1,
          segmentStartedAt: Date.now(),
          elapsedInSegment: 0,
        },
      };
    }

    case 'PAUSE': {
      if (!state.activeSession) return state;
      return {
        ...state,
        activeSession: { ...state.activeSession, isPaused: true, pausedAt: Date.now() },
      };
    }

    case 'RESUME': {
      if (!state.activeSession || state.activeSession.pausedAt === null) return state;
      const s = state.activeSession;
      const pauseDuration = Date.now() - (s.pausedAt as number);
      return {
        ...state,
        activeSession: {
          ...s,
          isPaused: false,
          pausedAt: null,
          // Shift wall-clock anchors forward by pause duration
          segmentStartedAt: s.segmentStartedAt + pauseDuration,
          sessionStartedAt: s.sessionStartedAt + pauseDuration,
        },
      };
    }

    case 'END_SESSION': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const record = {
        id: crypto.randomUUID(),
        templateId: s.templateId,
        templateName: s.template.name,
        completedAt: new Date().toISOString(),
        totalDuration: Math.round(s.totalElapsed),
        completed: false,
      };
      return {
        ...state,
        view: 'home',
        activeSession: null,
        lastCompletedSession: null,
        sessionHistory: [record, ...state.sessionHistory].slice(0, 50),
      };
    }

    case 'COMPLETE_SESSION': {
      if (!state.activeSession) return state;
      const s = state.activeSession;
      const record = {
        id: crypto.randomUUID(),
        templateId: s.templateId,
        templateName: s.template.name,
        completedAt: new Date().toISOString(),
        totalDuration: Math.round(s.totalElapsed),
        completed: true,
        mood: action.mood,
      };
      return {
        ...state,
        view: 'complete',
        activeSession: null,
        lastCompletedSession: record,
        sessionHistory: [record, ...state.sessionHistory].slice(0, 50),
      };
    }

    case 'SAVE_TEMPLATE': {
      const existing = state.customTemplates.findIndex(t => t.id === action.template.id);
      const templates = [...state.customTemplates];
      if (existing >= 0) {
        templates[existing] = action.template;
      } else {
        templates.push(action.template);
      }
      return { ...state, customTemplates: templates, editingTemplateId: null, view: 'templates' };
    }

    case 'DELETE_TEMPLATE':
      return {
        ...state,
        customTemplates: state.customTemplates.filter(t => t.id !== action.id),
      };

    case 'EDIT_TEMPLATE':
      return { ...state, editingTemplateId: action.id, view: action.id ? 'editor' : 'editor' };

    case 'HYDRATE':
      return { ...state, ...action.state };

    default:
      return state;
  }
}

export function getAllTemplates(state: AppState) {
  return [...builtInTemplates, ...state.customTemplates];
}

export function getTemplateById(state: AppState, id: string) {
  return getAllTemplates(state).find(t => t.id === id);
}

export function saveToStorage(state: AppState) {
  try {
    const { customTemplates, sessionHistory, lastTemplateId } = state;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ customTemplates, sessionHistory, lastTemplateId }));
  } catch {
    // Storage full or unavailable — fail silently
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
