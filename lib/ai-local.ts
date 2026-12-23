import { CATEGORY_LABELS, products, type Category, type Product } from "@/data/products";
import { money } from "@/lib/format";

export interface AiItem {
  slug: string;
  reason: string;
}

export interface AiReply {
  fallback: boolean;
  source: "gemini" | "local";
  intro: string;
  items: AiItem[];
  budget: number;
}

export const DEFAULT_BUDGET = 150;
export const MAX_KIT_ITEMS = 4;

export function clampBudget(n: number): number {
  return Math.max(5, Math.min(2000, Math.round(n)));
}

/** Pull a budget out of free text. Returns null when no number is present. */
export function parseBudget(query: string): number | null {
  const q = query.toLowerCase();
  const patterns = [
    /(?:under|below|max(?:imum)?|budget(?: of| is)?|less than|within|up to|upto|around|about|for|~)\s*\$?\s*(\d{2,4})/,
    /\$\s*(\d{2,4})/,
    /\b(\d{2,4})\s*(?:usd|dollars|bucks|budget)\b/,
    /\b(\d{2,4})\b/,
  ];
  for (const re of patterns) {
    const m = q.match(re);
    if (m) return clampBudget(Number(m[1]));
  }
  return null;
}

interface Intent {
  label: string;
  words: string[];
  cats: Category[];
  tags: string[];
}

const INTENTS: Intent[] = [
  {
    label: "running",
    words: ["run", "running", "jog", "jogging", "marathon", "5k", "10k", "tempo", "track", "trail"],
    cats: ["footwear"],
    tags: ["running", "sneakers", "racer", "socks", "shorts", "watch", "bottle", "leggings", "tee"],
  },
  {
    label: "gym",
    words: ["gym", "lift", "lifting", "strength", "workout", "weights", "fitness", "starter", "training", "train", "exercise"],
    cats: ["gear"],
    tags: ["gym", "training", "strength", "dumbbell", "gloves", "band", "bottle", "tee", "leggings", "duffel", "backpack"],
  },
  {
    label: "football",
    words: ["football", "soccer", "match", "pitch", "striker", "kickabout"],
    cats: ["gear", "men"],
    tags: ["football", "soccer", "jersey", "matchday", "ball", "gloves", "socks", "shorts", "footwear"],
  },
  {
    label: "yoga",
    words: ["yoga", "pilates", "mobility", "stretch", "flow", "mat"],
    cats: ["gear", "women"],
    tags: ["yoga", "mobility", "leggings", "tank", "training top", "mat", "band"],
  },
  {
    label: "boxing",
    words: ["boxing", "box", "bag work", "sparring", "combat"],
    cats: ["gear"],
    tags: ["boxing", "gloves", "band", "socks", "shorts", "tee", "bottle"],
  },
  {
    label: "cold-weather",
    words: ["cold", "winter", "warm", "rain", "jacket", "hoodie", "layer", "layers"],
    cats: ["men", "women"],
    tags: ["warm", "hoodie", "jacket", "outerwear", "sweatpants", "joggers"],
  },
  {
    label: "everyday",
    words: ["commute", "travel", "work", "school", "college", "everyday", "backpack", "bag", "gift"],
    cats: ["gear"],
    tags: ["backpack", "duffel", "bag", "cap", "bottle", "watch", "everyday", "tee"],
  },
];

function scoreProduct(p: Product, q: string, matched: Intent[]): { score: number; hit: string | null } {
  const hay = `${p.name} ${p.tags.join(" ")} ${CATEGORY_LABELS[p.category]}`.toLowerCase();
  let score = 0;
  let hit: string | null = null;
  for (const intent of matched) {
    if (intent.cats.includes(p.category)) {
      score += 2;
      hit = hit ?? intent.tags.find((t) => p.tags.includes(t)) ?? null;
    }
    for (const t of intent.tags) {
      if (p.tags.includes(t) || p.name.toLowerCase().includes(t)) {
        score += 3;
        hit = hit ?? t;
      }
    }
  }
  const tokens = q.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  for (const tok of tokens) {
    if (hay.includes(tok)) {
      score += 2;
      hit = hit ?? tok;
    }
  }
  if (p.wasPrice) score += 1;
  if (p.rating >= 4.7) score += 1;
  return { score, hit };
}

/** Local budget engine. Catalog-only, always within budget, totals recomputed from catalog prices. */
export function suggestLocal(query: string): AiReply {
  const q = query.trim().toLowerCase();
  const budget = parseBudget(q) ?? DEFAULT_BUDGET;
  const matched = INTENTS.filter((intent) => intent.words.some((w) => q.includes(w)));
  const label = matched[0]?.label ?? "training";

  const scored = products
    .map((p) => ({ p, ...scoreProduct(p, q, matched) }))
    .sort((a, b) => b.score - a.score || b.p.rating - a.p.rating || a.p.price - b.p.price);

  const pool = scored.some((s) => s.score > 0)
    ? scored.filter((s) => s.score > 0)
    : scored; // no intent: fall back to top-rated picks

  const picked: Array<{ p: Product; hit: string | null; score: number }> = [];
  let total = 0;
  for (const s of pool) {
    if (picked.length >= MAX_KIT_ITEMS) break;
    if (total + s.p.price > budget) continue;
    // keep the kit varied: at most two items from the same category
    if (picked.filter((x) => x.p.category === s.p.category).length >= 2 && matched.length > 0) continue;
    picked.push(s);
    total += s.p.price;
  }
  if (picked.length === 0) {
    const cheapest = [...products].sort((a, b) => a.price - b.price)[0];
    if (cheapest && cheapest.price <= budget) {
      picked.push({ p: cheapest, hit: cheapest.tags[0] ?? null, score: 1 });
      total = cheapest.price;
    }
  }

  if (picked.length === 0) {
    const cheapest = [...products].sort((a, b) => a.price - b.price)[0];
    return {
      fallback: true,
      source: "local",
      budget,
      intro: `Nothing in the store fits under ${money(budget)}. The lowest-priced item is ${cheapest.name} at ${money(cheapest.price)}. Try a budget of ${money(cheapest.price)} or more.`,
      items: [],
    };
  }

  const items: AiItem[] = picked.map(({ p, hit, score }) => {
    let reason: string;
    if (hit && matched.length > 0) {
      reason = `Matches your ${label} kit${hit !== label ? ` (${hit})` : ""} and fits the budget.`;
    } else if (p.wasPrice) {
      reason = `On deal at ${money(p.price)} — was ${money(p.wasPrice)}.`;
    } else {
      reason = `Top-rated ${CATEGORY_LABELS[p.category].toLowerCase()} pick that fits the budget.`;
    }
    if (score === 0 && picked.length > 0) reason = "Fits what is left of your budget.";
    return { slug: p.slug, reason };
  });

  const left = budget - total;
  const intro =
    picked.length === 1
      ? `Here is a ${label} pick for ${money(total)} — ${money(left)} under your ${money(budget)} budget.`
      : `Here is a ${label} kit for ${money(total)} — ${money(left)} under your ${money(budget)} budget.`;

  return { fallback: true, source: "local", intro, items, budget };
}

/** Validate model output against the catalog and the budget. Never trusts model prices. */
export function sanitizeAiItems(
  rawItems: Array<{ slug?: unknown; reason?: unknown }>,
  budget: number
): AiItem[] {
  const seen = new Set<string>();
  const out: AiItem[] = [];
  let total = 0;
  for (const raw of rawItems) {
    const slug = typeof raw?.slug === "string" ? raw.slug : "";
    const product = products.find((p) => p.slug === slug);
    if (!product || seen.has(slug)) continue;
    if (total + product.price > budget) continue;
    if (out.length >= MAX_KIT_ITEMS) break;
    seen.add(slug);
    total += product.price;
    const reason = typeof raw?.reason === "string" ? raw.reason.slice(0, 140) : "";
    out.push({ slug, reason: reason || "Fits your budget." });
  }
  return out;
}
