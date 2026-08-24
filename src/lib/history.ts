import { categories, type Category } from "@/data/categories";

const prefix = "history_";

function key(cat: Category) {
  return `${prefix}${cat.id}`;
}

function safeParse(raw: string | null): number[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

export function getHistory(cat: Category): number[] {
  if (typeof window === "undefined") return [];
  return safeParse(window.localStorage.getItem(key(cat)));
}

export function setHistory(cat: Category, values: number[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key(cat), JSON.stringify(values));
}

export function clearHistory(cat: Category) {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(key(cat));
}

export function clearAllHistory() {
  if (typeof window === "undefined") return;
  for (const c of categories) clearHistory(c);
}

export function addToHistory(cat: Category, value: number) {
  const current = getHistory(cat);
  if (!current.includes(value)) setHistory(cat, [...current, value]);
}

function usedWithinRange(cat: Category): number[] {
  return getHistory(cat).filter((n) => n >= 1 && n <= cat.count);
}

export function remainingCount(cat: Category) {
  return Math.max(cat.count - usedWithinRange(cat).length, 0);
}

export function totalAvailableVideos(): number {
  return categories.reduce((sum, c) => sum + remainingCount(c), 0);
}

export function getRecentHistory(cat: Category, limit = 5): number[] {
  const all = getHistory(cat);
  return all.slice(-limit).reverse();
}

/**
 * Picks a number not yet used in the category.
 * Returns { value, didReset } — didReset is true when the history was full
 * and had to be cleared before picking.
 */
export function pickUnusedNumber(cat: Category): { value: number; didReset: boolean } {
  let used = usedWithinRange(cat);
  let didReset = false;

  if (used.length >= cat.count) {
    clearHistory(cat);
    used = [];
    didReset = true;
  }

  const available: number[] = [];
  for (let i = 1; i <= cat.count; i++) {
    if (!used.includes(i)) available.push(i);
  }

  const idx = Math.floor(Math.random() * available.length);
  return { value: available[idx] ?? 1, didReset };
}
export function setCategoryCount(cat: Category, newCount: number) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`count_${cat.id}`, String(newCount));
  cat.count = newCount;
}
