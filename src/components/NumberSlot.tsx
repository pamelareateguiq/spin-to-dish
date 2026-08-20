import { useEffect, useRef, useState } from "react";

import { padNumber, randomInt } from "@/data/categories";
import { playTick } from "@/lib/sounds";

const ITEM = 112; // px per number row

function easeOutQuart(t: number) {
  return 1 - Math.pow(1 - t, 4);
}

/** Vertical slot reel of numbers that decelerates and stops on the winner. */
export function NumberSlot({
  winner,
  max,
  duration = 2600,
  onDone,
}: {
  winner: number;
  max: number;
  duration?: number;
  onDone: (n: number) => void;
}) {
  const [offset, setOffset] = useState(0);
  const doneRef = useRef(false);
  const [items] = useState<number[]>(() => {
    const list: number[] = [];
    for (let i = 0; i < 40; i++) list.push(randomInt(Math.max(max, 1)));
    list.push(winner);
    for (let i = 0; i < 3; i++) list.push(randomInt(Math.max(max, 1)));
    return list;
  });

  const winnerIndex = items.length - 4;

  useEffect(() => {
    const target = winnerIndex * ITEM;
    const start = performance.now();
    let raf = 0;
    let lastIdx = -1;

    const frame = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const value = target * easeOutQuart(p);
      setOffset(value);
      const idx = Math.round(value / ITEM);
      if (idx !== lastIdx) {
        lastIdx = idx;
        playTick();
      }
      if (p < 1) {
        raf = requestAnimationFrame(frame);
      } else if (!doneRef.current) {
        doneRef.current = true;
        onDone(winner);
      }
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="relative h-40 w-full overflow-hidden">
      <div
        className="absolute left-1/2 top-1/2 flex -translate-x-1/2 flex-col items-center"
        style={{ transform: `translate(-50%, ${-offset - ITEM / 2}px)` }}
      >
        {items.map((n, i) => (
          <div
            key={i}
            className="flex shrink-0 items-center justify-center font-mono text-[4.5rem] leading-none tabular-nums text-primary"
            style={{ height: ITEM }}
          >
            {padNumber(n)}
          </div>
        ))}
      </div>
    </div>
  );
}
