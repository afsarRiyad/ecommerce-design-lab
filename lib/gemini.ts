import "server-only";
import { CATEGORY_LABELS, products } from "@/data/products";
import { money } from "@/lib/format";
import { DEFAULT_BUDGET, parseBudget, sanitizeAiItems, type AiItem } from "@/lib/ai-local";

export interface GeminiResult {
  intro: string;
  items: AiItem[];
  budget: number;
}

const TIMEOUT_MS = 12000;

/**
 * Server-only Gemini call. The key never reaches the client.
 * Throws on any error so the route can answer { fallback: true }.
 */
export async function askGemini(query: string): Promise<GeminiResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("no key");
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const budget = parseBudget(query) ?? DEFAULT_BUDGET;

  const catalog = products
    .map((p) => `${p.slug} | ${p.name} | ${CATEGORY_LABELS[p.category]} | ${money(p.price)} | ${p.tags.join(", ")}`)
    .join("\n");

  const system = [
    "You are the APEXFIT kit builder for a sports store.",
    "Build a small kit (1 to 4 items) from the catalog below that fits the user's need and budget.",
    "Use ONLY slugs that appear in the catalog. Never invent products or prices.",
    "The sum of catalog prices must be less than or equal to the budget.",
    "Answer with JSON only: {\"intro\": string, \"items\": [{\"slug\": string, \"reason\": string}]}.",
    "intro is one short sentence. Each reason is under 14 words.",
    "Catalog:",
    catalog,
  ].join("\n");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: `Request: ${query}\nBudget: $${budget}` }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 700,
            responseMimeType: "application/json",
          },
        }),
      }
    );
    if (!res.ok) throw new Error(`gemini ${res.status}`);
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    const parsed = JSON.parse(text) as { intro?: unknown; items?: Array<{ slug?: unknown; reason?: unknown }> };
    const items = sanitizeAiItems(Array.isArray(parsed.items) ? parsed.items : [], budget);
    if (items.length === 0) throw new Error("empty kit");
    const intro =
      typeof parsed.intro === "string" && parsed.intro.trim()
        ? parsed.intro.trim().slice(0, 200)
        : "Here is a kit from our store that fits your budget.";
    return { intro, items, budget };
  } finally {
    clearTimeout(timer);
  }
}
