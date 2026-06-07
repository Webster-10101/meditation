import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../store';
import { FlowField } from './FlowField';
import { Prompt } from './Prompt';
import { useSessionEngine } from '../hooks/useSessionEngine';
import { useWakeLock } from '../hooks/useWakeLock';
import { prompts } from '../data/prompts';
import { writeMindfulSession } from '../platform/health';
import type { useAudio } from '../hooks/useAudio';
import type { useHaptics } from '../hooks/useHaptics';
import type { useSpeech } from '../hooks/useSpeech';

interface SessionProps {
  audio: ReturnType<typeof useAudio>;
  haptics: ReturnType<typeof useHaptics>;
  speech: ReturnType<typeof useSpeech>;
}

export function Session({ audio, haptics, speech }: SessionProps) {
  const { state, dispatch } = useApp();
  const settings = state.settings;

  const [prompt, setPrompt] = useState<string | null>(null);
  const [promptKey, setPromptKey] = useState(0);
  const [ending, setending] = useState(false);
  const [controlsShown, setControlsShown] = useState(false);

  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const endTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((text: string) => {
    setPrompt(settings.showPrompts ? text : null);
    setPromptKey(k => k + 1);
    if (settings.readAloud) speech.speak(text);
  }, [settings.showPrompts, settings.readAloud, speech]);

  const finish = useCallback((durationSec: number, completed: boolean) => {
    speech.cancel();
    audio.endBell();
    if (settings.haptics) haptics.end();
    setending(true);
    const record = {
      id: crypto.randomUUID(),
      startedAt: new Date(Date.now() - durationSec * 1000).toISOString(),
      durationSec,
      completed,
    };
    void writeMindfulSession(record);
    // The descending end bell rings over ~3.4s + decay — let it finish ringing
    // out and breathe before the screen changes, so the close feels intentional.
    endTimer.current = setTimeout(() => {
      dispatch({ type: 'RECORD_SESSION', record });
    }, 5200);
  }, [audio, haptics, speech, settings.haptics, dispatch]);

  const engine = useSessionEngine(settings, prompts, {
    onStart: (p) => {
      audio.startBell();
      if (settings.haptics) haptics.start();
      show(p);
    },
    onBell: (p) => {
      audio.intervalBell(settings.bellVoice);
      if (settings.haptics) haptics.bell();
      show(p);
    },
    onComplete: finish,
    onAbort: () => {
      speech.cancel();
      dispatch({ type: 'NAVIGATE', view: 'home' });
    },
  });

  useWakeLock(engine.phase === 'settling' || engine.phase === 'running');

  // Start the session when this screen mounts.
  useEffect(() => {
    engine.start();
    return () => {
      if (hideTimer.current) clearTimeout(hideTimer.current);
      if (endTimer.current) clearTimeout(endTimer.current);
      speech.cancel();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const revealControls = () => {
    if (ending) return;
    setControlsShown(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setControlsShown(false), 4000);
  };

  return (
    <div
      className={`screen session${ending ? ' is-ending' : ''}`}
      onClick={revealControls}
    >
      <FlowField />
      <div className="session-veil" />

      {!ending && (engine.phase === 'settling' || engine.phase === 'running') && (
        <div className="active-dot" aria-label="session active" role="status" />
      )}

      {engine.phase === 'settling' && (
        <p className="settle-hint">settling in…</p>
      )}

      <div className="prompt-stage">
        <Prompt text={ending ? null : prompt} promptKey={promptKey} />
      </div>

      <button
        className={`end-pill${controlsShown ? ' shown' : ''}`}
        onClick={(e) => {
          e.stopPropagation();
          engine.endNow();
        }}
        tabIndex={controlsShown ? 0 : -1}
      >
        End
      </button>
    </div>
  );
}
