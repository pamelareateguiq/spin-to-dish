import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";

import {
  categories,
  padNumber,
  randomCategory,
  randomInt,
  totalVideos,
  type Category,
} from "@/data/categories";
import { useSpinner } from "@/hooks/use-spinner";
import {
  addToHistory,
  clearAllHistory,
  clearHistory,
  getRecentHistory,
  pickUnusedNumber,
  remainingCount,
  totalAvailableVideos,
} from "@/lib/history";
import { cn } from "@/lib/utils";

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
  const [videoNumber, setVideoNumber] = useState<number | null>(null);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [totalAvailable, setTotalAvailable] = useState<number>(totalVideos);
  const [resetNotice, setResetNotice] = useState(false);

  const refreshTotalAvailable = useCallback(() => {
    setTotalAvailable(totalAvailableVideos());
  }, []);

  useEffect(() => {
    refreshTotalAvailable();
  }, [refreshTotalAvailable]);

  const catSpinner = useSpinner<Category>(
    useCallback(() => randomCategory(), []),
    2400,
  );

  const numSpinner = useSpinner<number>(
    useCallback(() => randomInt(category?.count ?? 99), [category?.count]),
    2600,
  );

  const spinCategory = () => {
    setVideoNumber(null);
    setCategory(null);
    setStage("spinningCategory");
    catSpinner.spin(randomCategory(), (c) => {
      setCategory(c);
      setStage("category");
    });
  };

  const spinNumber = (cat: Category) => {
    const { value, didReset } = pickUnusedNumber(cat);
    setResetNotice(didReset);
    setStage("spinningNumber");
    numSpinner.spin(value, (n) => {
      addToHistory(cat, n);
      setRemaining(remainingCount(cat));
      refreshTotalAvailable();
      setVideoNumber(n);
      setStage("result");
    });
  };

  const reset = () => {
    setStage("idle");
    setCategory(null);
    setVideoNumber(null);
    setResetNotice(false);
  };

  const resetCurrentHistory = () => {
    if (!category) return;
    clearHistory(category);
    setRemaining(remainingCount(category));
    refreshTotalAvailable();
    setResetNotice(false);
  };

  const resetAllHistory = () => {
    clearAllHistory();
    if (category) setRemaining(remainingCount(category));
    refreshTotalAvailable();
    setResetNotice(false);
  };

  const shownCategory = stage === "spinningCategory" ? catSpinner.display : category;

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

          {(stage === "spinningCategory" || stage === "category") && (
            <>
              {stage === "category" && (
                <p className="font-display text-xl font-extrabold tracking-widest text-primary">
                  ¡CATEGORÍA!
                </p>
              )}
              <div
                key={`${shownCategory?.id}-${stage}`}
                className={cn(
                  "text-[6.5rem] leading-none",
                  stage === "category" && "animate-pop-in",
                )}
              >
                {shownCategory?.emoji ?? "🎲"}
              </div>
              {stage === "category" && category && (
                <div className="animate-pop-in">
                  <p className="font-display text-4xl font-extrabold uppercase text-foreground">
                    {category.name}
                  </p>
                  <p className="mt-1 text-base font-bold text-muted-foreground">
                    {category.count} videos
                  </p>
                </div>
              )}
            </>
          )}

          {(stage === "spinningNumber" || stage === "result") && category && (
            <>
              <p className="font-display text-2xl font-extrabold uppercase text-foreground">
                <span className="mr-1">{category.emoji}</span>
                {category.name}
              </p>
              <div
                className={cn(
                  "font-mono text-[5.5rem] leading-none tabular-nums text-primary",
                  stage === "result" && "animate-pop-in",
                )}
              >
                {padNumber(
                  stage === "result"
                    ? (videoNumber ?? 0)
                    : (numSpinner.display ?? 0),
                )}
              </div>
              {stage === "result" && (
                <div className="animate-pop-in">
                  <p className="font-display text-2xl font-extrabold text-foreground">
                    VIDEO #{padNumber(videoNumber ?? 0)}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Busca este video en tu colección de TikTok.
                  </p>
                  {resetNotice && (
                    <p className="mt-2 text-sm font-bold text-accent">
                      Ya cocinaste todos los videos de esta categoría. ¡Reiniciando!
                    </p>
                  )}
                  <p className="mt-1 text-xs font-bold text-muted-foreground">
                    Quedan {remaining ?? 0} videos disponibles
                  </p>
                </div>
              )}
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
              <div className="flex justify-center gap-4">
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
        <span>{totalVideos} videos</span>
        {totalAvailable < totalVideos && (
          <>
            <span className="text-accent">•</span>
            <span>{totalAvailable} disponibles</span>
          </>
        )}
      </footer>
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
