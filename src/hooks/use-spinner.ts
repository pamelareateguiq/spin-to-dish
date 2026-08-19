import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Runs a decelerating "slot machine" tick loop for ~duration ms,
 * calling onTick with a random-ish index, then resolves with the final value.
 */
export function useSpinner<T>(items: () => T, duration = 2600) {
  const [display, setDisplay] = useState<T | null>(null);
  const [spinning, setSpinning] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const spin = useCallback(
    (final: T, onDone?: (v: T) => void) => {
      setSpinning(true);
      const start = performance.now();

      const tick = () => {
        const elapsed = performance.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        if (progress >= 1) {
          setDisplay(final);
          setSpinning(false);
          onDone?.(final);
          return;
        }
        setDisplay(items());
        // ease-out: interval grows from 55ms to ~320ms
        const delay = 55 + Math.pow(progress, 3) * 300;
        timer.current = setTimeout(tick, delay);
      };

      tick();
    },
    [duration, items],
  );

  return { display, spinning, spin, setDisplay };
}
