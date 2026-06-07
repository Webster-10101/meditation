import { useCallback, useRef } from 'react';

/**
 * Optional read-aloud of prompts via the Web Speech API.
 * Calm voice, slow rate, soft volume. No-ops gracefully where unsupported.
 * (A native TTS voice can replace this in the Capacitor phase.)
 */
export function useSpeech() {
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  const pickVoice = useCallback(() => {
    if (!supported || voiceRef.current) return;
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return;
    // Prefer a calm English voice; fall back to the first English one.
    const preferred = ['Samantha', 'Serena', 'Daniel', 'Karen', 'Moira'];
    voiceRef.current =
      voices.find(v => preferred.includes(v.name)) ??
      voices.find(v => v.lang.startsWith('en')) ??
      voices[0];
  }, [supported]);

  const warmUp = useCallback(() => {
    if (!supported) return;
    pickVoice();
    // Some engines populate voices asynchronously.
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }, [supported, pickVoice]);

  const speak = useCallback(
    (text: string) => {
      if (!supported) return;
      pickVoice();
      window.speechSynthesis.cancel();
      // Newlines are visual line-breaks, not pauses — soften to commas.
      const spoken = text.replace(/\n+/g, ', ');
      const u = new SpeechSynthesisUtterance(spoken);
      if (voiceRef.current) u.voice = voiceRef.current;
      u.rate = 0.78;
      u.pitch = 0.95;
      u.volume = 0.7;
      window.speechSynthesis.speak(u);
    },
    [supported, pickVoice],
  );

  const cancel = useCallback(() => {
    if (supported) window.speechSynthesis.cancel();
  }, [supported]);

  return { speak, cancel, warmUp };
}
