import { categories, padNumber } from "@/data/categories";
import { clearHistory, getRecentHistory, remainingCount, setCategoryCount } from "@/lib/history";
import { useState } from "react";

export function CollectionsModal({ onClose }: { onClose: () => void }) {
  const [, forceRender] = useState(0);
  const refresh = () => forceRender(n => n + 1);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-foreground/40 px-0">
      <div className="w-full max-w-sm rounded-t-3xl border-t-2 border-border bg-card p-6 pb-10 max-h-[85dvh] overflow-y-auto">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-foreground">Mis colecciones</h2>
          <button type="button" onClick={onClose} className="text-2xl text-muted-foreground">✕</button>
        </div>

        <div className="flex flex-col gap-4">
          {categories.map(cat => {
            const recent = getRecentHistory(cat, 5);
            const remaining = remainingCount(cat);
            return (
              <div key={cat.id} className="rounded-2xl border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{cat.emoji}</span>
                    <span className="font-display font-extrabold text-foreground">{cat.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={999}
                      defaultValue={cat.count}
                      className="w-16 rounded-xl border border-border bg-card px-2 py-1 text-center font-mono text-sm text-foreground outline-none focus:border-primary"
                      onBlur={(e) => {
                        const n = Number.parseInt(e.target.value, 10);
                        if (Number.isFinite(n) && n >= 1) {
                          setCategoryCount(cat, n);
                          refresh();
                        }
                      }}
                    />
                    <span className="text-xs text-muted-foreground">videos</span>
                  </div>
                </div>

                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">{remaining} disponibles</span>
                  <button
                    type="button"
                    onClick={() => { clearHistory(cat); refresh(); }}
                    className="text-xs text-muted-foreground underline underline-offset-2"
                  >
                    Reiniciar
                  </button>
                </div>

                {recent.length > 0 && (
                  <div className="mt-2 text-xs text-muted-foreground">
                    Recientes: {recent.map(n => `#${padNumber(n)}`).join(" · ")}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => { categories.forEach(c => clearHistory(c)); refresh(); }}
          className="mt-6 w-full text-center text-xs font-bold text-muted-foreground underline underline-offset-4"
        >
          Reiniciar historial completo
        </button>
      </div>
    </div>
  );
}
