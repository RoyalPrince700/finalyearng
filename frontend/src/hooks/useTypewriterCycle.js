import { useEffect, useRef, useState } from 'react';

const TYPING_MS = 42;
const DELETING_MS = 24;
const PAUSE_AFTER_TYPE_MS = 2600;
const PAUSE_BETWEEN_PHRASES_MS = 480;

/**
 * Cycles through phrases with a typewriter effect. Pauses when `enabled` is false.
 * Respects prefers-reduced-motion (shows first phrase only).
 */
export function useTypewriterCycle(phrases, enabled = true) {
  const [display, setDisplay] = useState('');
  const runIdRef = useRef(0);

  useEffect(() => {
    if (!enabled || !phrases?.length) {
      setDisplay('');
      return undefined;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setDisplay(phrases[0]);
      return undefined;
    }

    const runId = ++runIdRef.current;
    let phraseIndex = 0;
    let charIndex = 0;
    let phase = 'typing';
    let timerId;

    const schedule = (ms, fn) => {
      timerId = window.setTimeout(fn, ms);
    };

    const tick = () => {
      if (runId !== runIdRef.current) return;

      const phrase = phrases[phraseIndex];

      if (phase === 'typing') {
        charIndex += 1;
        setDisplay(phrase.slice(0, charIndex));
        if (charIndex >= phrase.length) {
          phase = 'pause';
          schedule(PAUSE_AFTER_TYPE_MS, tick);
        } else {
          schedule(TYPING_MS, tick);
        }
        return;
      }

      if (phase === 'pause') {
        phase = 'deleting';
        schedule(0, tick);
        return;
      }

      charIndex -= 1;
      setDisplay(phrase.slice(0, charIndex));
      if (charIndex <= 0) {
        phraseIndex = (phraseIndex + 1) % phrases.length;
        phase = 'typing';
        schedule(PAUSE_BETWEEN_PHRASES_MS, tick);
      } else {
        schedule(DELETING_MS, tick);
      }
    };

    setDisplay('');
    schedule(PAUSE_BETWEEN_PHRASES_MS, tick);

    return () => {
      runIdRef.current += 1;
      window.clearTimeout(timerId);
    };
  }, [phrases, enabled]);

  return display;
}