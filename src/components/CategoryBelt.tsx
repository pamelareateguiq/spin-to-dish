import { useEffect, useRef, useState } from "react";

import { categories, type Category } from "@/data/categories";
import { playTick } from "@/lib/sounds";

const ITEM = 112; // px per emoji slot

function easeOutQuart(t: number) {
  return 1 - Math.pow(1 - t, 4);
}

/** Horizontal reel of emojis that decelerates and stops on the winner. */
export function CategoryBelt({
  winner,
  duration = 2600,
  onDone,
}: {
  winner: Category;
  duration?: number;
  onDone: (c: Category) => void;
}) {
  const [offset, setOffset] = useState(0);
  const doneRef = useRef(false);
  const [items] = useState<Category[]>(() => {
    const list: Category[] = [];
    for (let r = 0; r < 6; r++) list.push(...categories);
    list.push(winner);
    list.push(...categories.slice(0, 3));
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
    <div className="relative h-32 w-full overflow-hidden">
      <div
        className="absolute left-1/2 top-1/2 flex -translate-y-1/2 items-center"
        style={{ transform: `translate(${-offset - ITEM / 2}px, -50%)` }}
      >
        {items.map((c, i) => (
          <div
            key={`${c.id}-${i}`}
            className="flex shrink-0 items-center justify-center text-7xl"
            style={{ width: ITEM }}
          >
            {c.emoji}
          </div>
        ))}
      </div>
    </div>
  );
}
