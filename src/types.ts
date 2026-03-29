export interface Segment {
  id: string;
  name: string;
  duration: number; // seconds
  instruction: string;
  transitionSound: 'bell' | 'bowl' | 'chime' | 'none';
}

export interface Template {
  id: string;
  name: string;
  description: string;
  segments: Segment[];
  totalDuration: number;
  isBuiltIn: boolean;
  icon: string;
  createdAt: string;
  lastUsedAt?: string;
}

export interface SessionRecord {
  id: string;
  templateId: string;
  templateName: string;
  completedAt: string;
  totalDuration: number;
  completed: boolean;
  mood?: 'calm' | 'neutral' | 'energised';
}

export interface ActiveSession {
  templateId: string;
  template: Template;
  currentSegmentIndex: number;
  segmentStartedAt: number; // Date.now() wall clock
  sessionStartedAt: number;
  elapsedInSegment: number;
  totalElapsed: number;
  isPaused: boolean;
  pausedAt: number | null;
  isComplete: boolean;
}

export type View = 'home' | 'templates' | 'editor' | 'session' | 'complete';

export interface AppState {
  view: View;
  customTemplates: Template[];
  sessionHistory: SessionRecord[];
  lastTemplateId: string | null;
  editingTemplateId: string | null;
  activeSession: ActiveSession | null;
  lastCompletedSession: SessionRecord | null;
}

export type AppAction =
  | { type: 'NAVIGATE'; view: View }
  | { type: 'START_SESSION'; template: Template }
  | { type: 'TICK'; now: number }
  | { type: 'NEXT_SEGMENT' }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'END_SESSION' }
  | { type: 'COMPLETE_SESSION'; mood?: 'calm' | 'neutral' | 'energised' }
  | { type: 'SAVE_TEMPLATE'; template: Template }
  | { type: 'DELETE_TEMPLATE'; id: string }
  | { type: 'EDIT_TEMPLATE'; id: string | null }
  | { type: 'HYDRATE'; state: Partial<AppState> };
