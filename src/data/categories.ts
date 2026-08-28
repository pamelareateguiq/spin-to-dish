export type Category = {
  id: string;
  name: string;
  emoji: string;
  count: number;
};

export const categories: Category[] = [
  { id: "asiatico", name: "Asiático", emoji: "🥢", count: 128 },
  { id: "snacks", name: "Snacks", emoji: "🍿", count: 180 },
  { id: "pan", name: "Pan y masa", emoji: "🍞", count: 78 },
  { id: "vegetales", name: "Vegetales", emoji: "🥕", count: 35 },
  { id: "postres", name: "Postres", emoji: "🍰", count: 100 },
  { id: "sopas", name: "Sopas", emoji: "🍲", count: 79 },
  { id: "carne", name: "Carne", emoji: "🥩", count: 21 },
  { id: "salsas", name: "Salsas", emoji: "🥫", count: 54 },
  { id: "pastas", name: "Pastas", emoji: "🍝", count: 56 },
  { id: "pollo", name: "Pollo", emoji: "🍗", count: 26 },
  { id: "ensalada", name: "Ensalada", emoji: "🥗", count: 10 },
  { id: "bebidas", emoji: "🥤", name: "Bebidas", count: 50 },
];

const countPrefix = "count_";

/** Reads custom counts from localStorage and applies them to the categories array. */
export function loadCustomCounts() {
  if (typeof window === "undefined") return;
  for (const c of categories) {
    const raw = window.localStorage.getItem(`${countPrefix}${c.id}`);
    if (!raw) continue;
    const n = Number.parseInt(raw, 10);
    if (Number.isFinite(n) && n >= 1 && n <= 999) c.count = n;
  }
}

export function setCategoryCount(cat: Category, value: number) {
  const n = Math.min(Math.max(Math.round(value), 1), 999);
  cat.count = n;
  const target = categories.find((c) => c.id === cat.id);
  if (target) target.count = n;
  if (typeof window !== "undefined") {
    window.localStorage.setItem(`${countPrefix}${cat.id}`, String(n));
  }
  return n;
}

export function totalVideos() {
  return categories.reduce((sum, c) => sum + c.count, 0);
}

export function randomInt(maxInclusive: number) {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return ((buf[0] ?? 0) % maxInclusive) + 1;
  }
  return Math.floor(Math.random() * maxInclusive) + 1;
}

export function randomCategory(): Category {
  return categories[randomInt(categories.length) - 1] as Category;
}

export function padNumber(n: number) {
  return String(n).padStart(3, "0");
}
