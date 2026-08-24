import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import { CategoryBelt } from "@/components/CategoryBelt";
import { NumberSlot } from "@/components/NumberSlot";
import {
  categories,
  loadCustomCounts,
  padNumber,
  randomCategory,
  setCategoryCount,
  totalVideos,
  type Category,
} from "@/data/categories";
import {
  addToHistory,
  clearAllHistory,
  clearHistory,
  getRecentHistory,
  pickUnusedNumber,
  remainingCount,
  totalAvailableVideos,
} from "@/lib/history";
import { playDing, playFanfare, unlockAudio } from "@/lib/sounds";
import { cn } from "@/lib/utils";
import { CollectionsModal } from "@/components/CollectionsModal";

const TITLE = "¿Qué cocino hoy? — Ruleta de recetas";
const DESCRIPTION =
  "Ruleta aleatoria que elige una categoría de cocina y el número del video dentro de tu colección de TikTok.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: Index,
});

type Stage = "idle" | "spinningCategory" | "category" | "spinningNumber" | "result";

function Index() {
  const [stage, setStage] = useState<Stage>("idle");
  const [category, setCategory] = useState<Category | null>(null);
  const [pendingCategory, setPendingCategory] = useState<Category | null>(null);
  const [videoNumber, setVideoNumber] = useState<number | null>(null);
  const [pendingNumber, setPendingNumber] = useState<number | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [totalAvailable, setTotalAvailable] = useState<number>(0);
  const [editing, setEditing] = useState(false);
  const [editValue, setEditValue] = useState("");
  const [showCollections, setShowCollections] = useState(false);

  const refreshTotals = useCallback(() => {
    setTotal(totalVideos());
    setTotalAvailable(totalAvailableVideos());
  }, []);

  useEffect(() => {
    loadCustomCounts();
    refreshTotals();
  }, [refreshTotals]);

  const spinCategory = () => {
    unlockAudio();
    setVideoNumber(null);
    setCategory(null);
    setPendingCategory(randomCategory());
    setStage("spinningCategory");
  };

  const spinNumber = (cat: Category) => {
    unlockAudio();
    const { value } = pickUnusedNumber(cat);
    setPendingNumber(value);
    setVideoNumber(null);
    setStage("spinningNumber");
  };

  const onCategoryDone = (c: Category) => {
    playDing();
    setCategory(c);
    setStage("category");
  };

  const onNumberDone = (n: number) => {
    if (!category) return;
    playFanfare();
    addToHistory(category, n);
    refreshTotals();
    setVideoNumber(n);
    setStage("result");
  };

  const reset = () => {
    setStage("idle");
    setCategory(null);
    setVideoNumber(null);
  };

  const resetCurrentHistory = () => {
    if (!category) return;
    clearHistory(category);
    refreshTotals();
  };

  const resetAllHistory = () => {
    clearAllHistory();
    refreshTotals();
  };

  const saveCount = () => {
    if (!category) return;
    const n = Number.parseInt(editValue, 10);
    if (Number.isFinite(n)) {
      const applied = setCategoryCount(category, n);
      setCategory({ ...category, count: applied });
      refreshTotals();
    }
    setEditValue("");
    setEditing(false);
  };

  return (
    <main className="relative flex min-h-[100dvh] flex-col items-center justify-between overflow-hidden bg-background px-5 py-8 font-sans">
      <BackgroundDeco />

      <header className="relative z-10 text-center">
        <div className="text-5xl animate-wobble">🎰</div>
        <h1 className="mt-2 font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground sm:text-4xl">
          ¿QUÉ COCINO HOY?
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">Deja que el azar decida.</p>
      </header>

      <section className="relative z-10 flex w-full max-w-sm flex-1 flex-col items-center justify-center gap-6 py-6">
        <div className="slot-window flex aspect-square w-full flex-col items-center justify-center gap-3 rounded-[2.5rem] px-6 text-center">
          {stage === "idle" && (
            <>
              <div className="text-8xl">🍳</div>
              <p className="font-display text-lg text-muted-foreground">
                Toca GIRAR para empezar
              </p>
            </>
          )}

          {stage === "spinningCategory" && pendingCategory && (
            <CategoryBelt winner={pendingCategory} onDone={onCategoryDone} />
          )}

          {stage === "category" && category && (
            <>
              <div className="animate-pop-in text-[6.5rem] leading-none">{category.emoji}</div>
              <p className="animate-pop-in font-display text-3xl font-extrabold uppercase text-foreground">
                💥 ¡{category.name}!
              </p>
            </>
          )}

          {stage === "spinningNumber" && category && pendingNumber !== null && (
            <>
              <p className="font-display text-lg font-extrabold uppercase text-muted-foreground">
                <span className="mr-1">{category.emoji}</span>
                {category.name}
              </p>
              <NumberSlot
                winner={pendingNumber}
                max={category.count}
                onDone={onNumberDone}
              />
            </>
          )}

          {stage === "result" && category && (
            <>
              <p className="font-display text-2xl font-extrabold uppercase text-foreground">
                <span className="mr-1">{category.emoji}</span>
                {category.name}
              </p>
              <div className="animate-pop-in font-mono text-[5rem] leading-none tabular-nums text-primary">
                #{padNumber(videoNumber ?? 0)}
              </div>
              <p className="font-display text-2xl font-extrabold uppercase text-foreground">
                BUSCA EL VIDEO {videoNumber ?? 0}
              </p>
              <p className="text-sm text-muted-foreground">
                Quedan {category ? remainingCount(category) : 0} videos disponibles
              </p>
            </>
          )}
        </div>

        <div className="flex w-full flex-col gap-3">
          {stage === "idle" && <BigButton onClick={spinCategory}>🎲 GIRAR</BigButton>}

          {stage === "category" && category && (
            <BigButton onClick={() => spinNumber(category)}>🎲 ELEGIR VIDEO</BigButton>
          )}

          {(stage === "spinningCategory" || stage === "spinningNumber") && (
            <BigButton disabled>⏳ GIRANDO...</BigButton>
          )}

          {stage === "result" && category && (
            <>
              <BigButton onClick={() => spinNumber(category)}>🔄 GIRAR DE NUEVO</BigButton>
              <BigButton variant="soft" onClick={reset}>
                🏠 NUEVA CATEGORÍA
              </BigButton>
              <div className="flex flex-wrap justify-center gap-4">
                <button
                  type="button"
                  onClick={resetCurrentHistory}
                  className="text-xs font-bold text-muted-foreground underline underline-offset-4"
                >
                  Reiniciar historial de {category.name}
                </button>
                <button
                  type="button"
                  onClick={resetAllHistory}
                  className="text-xs font-bold text-muted-foreground underline underline-offset-4"
                >
                  Reiniciar todo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditValue("");
                    setEditing(true);
                  }}
                  className="text-xs font-bold text-muted-foreground underline underline-offset-4"
                >
                  ✏️ Editar
                </button>
              </div>
              {getRecentHistory(category).length > 0 && (
                <p className="text-center text-xs font-bold text-muted-foreground">
                  <span className="mr-1">{category.emoji}</span>
                  Recientes:{" "}
                  {getRecentHistory(category)
                    .map((n) => `#${padNumber(n)}`)
                    .join(" · ")}
                </p>
              )}
            </>
          )}
        </div>
      </section>

      <footer className="relative z-10 flex items-center gap-3 rounded-full border border-border bg-card px-5 py-2 text-sm font-bold text-muted-foreground">
  <span>{categories.length} categorías</span>
  <span className="text-accent">•</span>
  <span>{total} videos</span>
  {totalAvailable < total && (
    <>
      <span className="text-accent">•</span>
      <span>{totalAvailable} disponibles</span>
    </>
  )}
  <span className="text-accent">•</span>
  <button type="button" onClick={() => setShowCollections(true)} className="underline underline-offset-2">
    ⚙️ Gestionar
  </button>
</footer>

{showCollections && <CollectionsModal onClose={() => setShowCollections(false)} />}

      {editing && category && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 px-6">
          <div className="w-full max-w-xs rounded-3xl border-2 border-border bg-card p-6 text-center">
            <p className="font-display text-xl font-extrabold text-foreground">
              {category.emoji} {category.name}
            </p>
            <p className="mt-1 text-xs font-bold text-muted-foreground">
              Cantidad de videos (1–999)
            </p>
            <input
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              placeholder={String(category.count)}
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="mt-4 w-full rounded-2xl border-2 border-border bg-background px-4 py-3 text-center font-mono text-2xl tabular-nums text-foreground outline-none focus:border-primary"
            />
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 rounded-2xl border-2 border-border bg-card px-4 py-3 font-display text-base font-extrabold text-foreground"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={saveCount}
                className="flex-1 rounded-2xl px-4 py-3 font-display text-base font-extrabold text-primary-foreground"
                style={{ backgroundImage: "var(--gradient-play)" }}
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function BigButton({
  children,
  onClick,
  disabled,
  variant = "play",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "play" | "soft";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "w-full rounded-3xl px-6 py-5 font-display text-2xl font-extrabold tracking-wide transition-all active:translate-y-1 disabled:opacity-70",
        variant === "play"
          ? "text-primary-foreground shadow-[var(--shadow-btn)] active:shadow-none"
          : "border-2 border-border bg-card text-foreground",
      )}
      style={variant === "play" ? { backgroundImage: "var(--gradient-play)" } : undefined}
    >
      {children}
    </button>
  );
}

function BackgroundDeco() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-16 top-10 text-9xl opacity-10">🍅</div>
      <div className="absolute -right-12 top-1/3 text-9xl opacity-10">🥑</div>
      <div className="absolute bottom-10 -left-10 text-9xl opacity-10">🧄</div>
      <div className="absolute -right-16 bottom-24 text-9xl opacity-10">🌶️</div>
    </div>
  );
}
