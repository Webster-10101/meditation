import { useRef, useCallback } from 'react';
import type { SoundType } from '../types';

const SOUND_CONFIG = {
  bell: { freq: 880, harmonics: [1, 0.3, 0.15], decay: 2.8 },
  bowl: { freq: 220, harmonics: [1, 0.5, 0.35, 0.2], decay: 4.5 },
  chime: { freq: 660, harmonics: [1, 0.2, 0.1], decay: 2.0 },
} as const;

export function useAudio() {
  const ctxRef = useRef<AudioContext | null>(null);
  const volumeRef = useRef(0.5);

  const setVolume = useCallback((v: number) => {
    volumeRef.current = Math.max(0, Math.min(1, v));
  }, []);

  const getContext = useCallback(() => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioContext();
    }
    // iOS reports a non-standard 'interrupted' state after a call/alarm/Siri,
    // so resume on anything that isn't running, not just 'suspended'.
    if (ctxRef.current.state !== 'running') {
      ctxRef.current.resume().catch(() => {});
    }
    return ctxRef.current;
  }, []);

  /** Strike a single resonant tone. `at` is an absolute AudioContext time. */
  const strike = useCallback(
    (type: SoundType, opts?: { at?: number; gain?: number; freqScale?: number }) => {
      const ctx = getContext();
      const config = SOUND_CONFIG[type];
      const at = opts?.at ?? ctx.currentTime;
      const level = volumeRef.current * (opts?.gain ?? 1);
      const baseFreq = config.freq * (opts?.freqScale ?? 1);

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, at);
      master.gain.exponentialRampToValueAtTime(Math.max(0.0001, 0.4 * level), at + 0.01);
      master.gain.exponentialRampToValueAtTime(0.0001, at + config.decay);
      master.connect(ctx.destination);

      config.harmonics.forEach((amplitude, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * (i + 1), at);
        osc.detune.setValueAtTime(Math.random() * 4 - 2, at); // slight warmth
        gain.gain.setValueAtTime(amplitude * 0.4, at);
        gain.gain.exponentialRampToValueAtTime(0.0001, at + config.decay * (1 - i * 0.15));
        osc.connect(gain);
        gain.connect(master);
        osc.start(at);
        osc.stop(at + config.decay);
      });
    },
    [getContext],
  );

  /** The opening strike — one warm bowl. */
  const startBell = useCallback(() => {
    strike('bowl', { gain: 0.9 });
  }, [strike]);

  /** An interval bell in the chosen voice. */
  const intervalBell = useCallback(
    (voice: SoundType) => {
      strike(voice);
    },
    [strike],
  );

  /** The closing — a four-tone descending cadence that resolves an octave below.
   * The extra low resolving tone makes this unmistakably "the end" eyes-closed,
   * vs the single strike of an interval bell. Tighter spacing reads as one
   * phrase, not separate strikes. Final tone starts at 3.4s, inside the 5.2s
   * linger before the Complete screen. */
  const endBell = useCallback(() => {
    const ctx = getContext();
    const t = ctx.currentTime;
    strike('bowl', { at: t, gain: 0.9, freqScale: 1.0 });
    strike('bowl', { at: t + 1.2, gain: 0.8, freqScale: 0.75 });
    strike('bowl', { at: t + 2.4, gain: 0.75, freqScale: 0.5 });
    strike('bowl', { at: t + 3.4, gain: 0.85, freqScale: 0.375 });
  }, [getContext, strike]);

  /** Unlock the audio context on a user gesture (iOS requirement).
   * Resuming alone is unreliable on iOS Safari — you must actually play a
   * (silent) buffer synchronously inside the gesture to open the output. */
  const warmUp = useCallback(() => {
    const ctx = getContext();
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
    if (ctx.state === 'suspended') void ctx.resume();
  }, [getContext]);

  return { startBell, intervalBell, endBell, warmUp, setVolume };
}
