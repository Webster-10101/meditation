import { useRef, useCallback } from 'react';

type SoundType = 'bell' | 'bowl' | 'chime' | 'none';

const SOUND_CONFIG = {
  bell: { freq: 880, harmonics: [1, 0.3, 0.15], decay: 2.5 },
  bowl: { freq: 220, harmonics: [1, 0.5, 0.35, 0.2], decay: 4 },
  chime: { freq: 660, harmonics: [1, 0.2, 0.1], decay: 1.8 },
} as const;

export function useAudio() {
  const ctxRef = useRef<AudioContext | null>(null);

  const getContext = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }, []);

  const play = useCallback((type: SoundType) => {
    if (type === 'none') return;

    const ctx = getContext();
    const config = SOUND_CONFIG[type];
    const now = ctx.currentTime;

    // Master gain
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.4, now);
    master.gain.exponentialRampToValueAtTime(0.001, now + config.decay);
    master.connect(ctx.destination);

    // Create harmonics
    config.harmonics.forEach((amplitude, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(config.freq * (i + 1), now);
      // Slight detune for warmth
      osc.detune.setValueAtTime(Math.random() * 4 - 2, now);

      gain.gain.setValueAtTime(amplitude * 0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + config.decay * (1 - i * 0.15));

      osc.connect(gain);
      gain.connect(master);

      osc.start(now);
      osc.stop(now + config.decay);
    });
  }, [getContext]);

  // Warm up the audio context on first user interaction
  const warmUp = useCallback(() => {
    getContext();
  }, [getContext]);

  return { play, warmUp };
}
