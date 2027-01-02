import { useCallback, useEffect, useRef, useState } from 'react';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

/**
 * Reusable Viki Studio L->R fixed-width monospace scramble link/button label.
 * Keeps `minWidth: ${text.length}ch` so scrambling causes zero layout shift.
 */
export function useVikiScramble(text) {
  const [display, setDisplay] = useState(text);
  const rafRef = useRef(0);

  useEffect(() => {
    setDisplay(text);
    return () => cancelAnimationFrame(rafRef.current);
  }, [text]);

  const trigger = useCallback(() => {
    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      window.matchMedia('(hover: none)').matches
    ) {
      return;
    }
    cancelAnimationFrame(rafRef.current);

    const duration = 240;
    const start = performance.now();
    let lastTick = 0;

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      if (now - lastTick >= 36 || progress === 1) {
        lastTick = now;
        const locked = Math.floor(progress * text.length);
        let out = '';
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          out +=
            ch === ' ' || i < locked || progress === 1
              ? ch
              : GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        }
        setDisplay(out);
      }
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        setDisplay(text);
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [text]);

  return {
    display,
    trigger,
    style: { minWidth: `${text.length}ch`, display: 'inline-block', fontVariantNumeric: 'tabular-nums' },
  };
}
