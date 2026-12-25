"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUp, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { getProduct } from "@/data/products";
import { money } from "@/lib/format";
import { suggestLocal, type AiItem } from "@/lib/ai-local";
import { useUI } from "@/lib/store";
import { useDismiss } from "@/lib/useBodyLock";
import { useReducedMotion } from "@/lib/useReducedMotion";

interface Message {
  id: number;
  role: "user" | "ai";
  text: string;
  items?: AiItem[];
  budget?: number;
  source?: "gemini" | "local";
}

const QUICK = [
  "Running kit under $200",
  "Gym starter under $150",
  "Football kit under $120",
  "Yoga set under $100",
];

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Recompute the kit from catalog prices only; drop anything that would break the budget. */
function fitKit(items: AiItem[], budget: number) {
  const seen = new Set<string>();
  const kit: Array<{ slug: string; reason: string; product: NonNullable<ReturnType<typeof getProduct>> }> = [];
  let total = 0;
  for (const it of items) {
    const product = getProduct(it.slug);
    if (!product || seen.has(it.slug)) continue;
    if (total + product.price > budget) continue;
    seen.add(it.slug);
    total += product.price;
    kit.push({ slug: it.slug, reason: it.reason, product });
  }
  return { kit, total };
}

export default function AiDock() {
  const open = useUI((s) => s.aiOpen);
  const openAI = useUI((s) => s.openAI);
  const closeAI = useUI((s) => s.closeAI);
  const askConfirm = useUI((s) => s.askConfirm);
  const reduce = useReducedMotion();

  // Viewport size + safe-area inset, so the box can morph from the 56px button to the panel with numbers.
  const [vp, setVp] = useState<{ w: number; h: number; safeBottom: number } | null>(null);
  useEffect(() => {
    const measure = () => {
      const probe = document.createElement("div");
      probe.style.cssText =
        "position:fixed;left:0;bottom:0;width:0;height:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none";
      document.body.appendChild(probe);
      const safeBottom = probe.getBoundingClientRect().height;
      probe.remove();
      setVp({ w: window.innerWidth, h: window.innerHeight, safeBottom });
    };
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
    };
  }, []);

  const panelRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  const close = () => {
    closeAI();
    window.setTimeout(
      () => document.querySelector<HTMLElement>("[data-ai-fab]")?.focus({ preventScroll: true }),
      reduce ? 20 : 90
    );
  };

  useDismiss(panelRef, close, open);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 640px)").matches;
    const t = window.setTimeout(() => {
      if (desktop) inputRef.current?.focus({ preventScroll: true });
    }, reduce ? 20 : 180);
    return () => window.clearTimeout(t);
  }, [open, reduce]);

  useEffect(() => {
    if (!open) return;
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open, busy]);

  const ask = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    setInput("");
    setBusy(true);
    const userMsg: Message = { id: Date.now(), role: "user", text };
    setMessages((m) => [...m, userMsg]);

    let reply: { intro: string; items: AiItem[]; budget: number; source: "gemini" | "local" } | null = null;
    try {
      const ctrl = new AbortController();
      const timer = window.setTimeout(() => ctrl.abort(), 9000);
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text }),
        signal: ctrl.signal,
      });
      window.clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          fallback?: boolean;
          intro?: string;
          items?: AiItem[];
          budget?: number;
        };
        if (data && data.fallback === false && Array.isArray(data.items) && data.items.length > 0) {
          reply = {
            intro: typeof data.intro === "string" ? data.intro : "Here is a kit that fits your budget.",
            items: data.items,
            budget: Number(data.budget) || 150,
            source: "gemini",
          };
        }
      }
    } catch {
      reply = null;
    }
    if (!reply) {
      const local = suggestLocal(text);
      reply = { intro: local.intro, items: local.items, budget: local.budget, source: "local" };
    }
    const finalReply = reply;
    setMessages((m) => [
      ...m,
      {
        id: Date.now() + 1,
        role: "ai",
        text: finalReply.intro,
        items: finalReply.items,
        budget: finalReply.budget,
        source: finalReply.source,
      },
    ]);
    setBusy(false);
  };

  // Collapsed: 56px circle at the bottom-right. Open: 430px panel on desktop, a floating sheet on phones.
  const desktop = (vp?.w ?? 1024) >= 640;
  const safeBottom = vp?.safeBottom ?? 0;
  const openBox = desktop
    ? { right: 20, bottom: 20, width: 430, height: Math.max(320, Math.min(640, (vp?.h ?? 800) - 40)), radius: 28 }
    : {
        right: 12,
        bottom: safeBottom + 16,
        width: Math.max(56, (vp?.w ?? 390) - 24),
        height: Math.round((vp?.h ?? 800) * 0.54),
        radius: 28,
      };
  const shutBox = {
    right: desktop ? 20 : 16,
    bottom: desktop ? 20 : safeBottom + 24,
    width: 56,
    height: 56,
    radius: 9999,
  };
  const box = open ? openBox : shutBox;
  const morph = reduce ? { duration: 0.01 } : { duration: 0.55, ease: EASE };

  return (
    <motion.div
      ref={panelRef}
      initial={false}
      animate={{
        right: box.right,
        bottom: box.bottom,
        width: box.width,
        height: box.height,
        borderRadius: box.radius,
      }}
      transition={morph}
      className="pointer-events-auto fixed z-[70] overflow-hidden bg-lime text-green-950 shadow-[0_24px_60px_-20px_rgba(4,18,11,0.65)]"
    >
      <button
        data-ai-fab=""
        type="button"
        onClick={openAI}
        aria-label="Open the AI kit builder"
        aria-haspopup="dialog"
        tabIndex={open ? -1 : 0}
        className={`absolute inset-0 grid h-full w-full place-items-center rounded-full transition-opacity duration-200 ${
          open ? "pointer-events-none opacity-0" : "opacity-100 active:scale-95"
        }`}
      >
        <span aria-hidden className="font-display text-[17px] leading-none tracking-[0.08em]">
          AI
        </span>
      </button>

      {/* Content keeps the open size, so it never reflows while the box grows; it just fades in. */}
      <motion.div
        role="dialog"
        aria-label="AI kit builder"
        aria-hidden={!open}
        inert={!open}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{
          duration: reduce ? 0.01 : open ? 0.25 : 0.16,
          delay: reduce ? 0 : open ? 0.1 : 0,
          ease: "easeOut",
        }}
        style={{ width: openBox.width, height: openBox.height }}
        className={`on-dark absolute bottom-0 right-0 overflow-hidden bg-green-900 text-paper ${
          open ? "" : "pointer-events-none"
        }`}
      >
        <div className="relative z-10 flex h-full min-h-0 flex-col">
          {/* Grab handle: phone-only cue that this is a sheet you can dismiss */}
          <div aria-hidden className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-paper/30 sm:hidden" />
              <div className="flex shrink-0 items-start gap-3 border-b border-paper/10 px-4 py-3 sm:py-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lime text-green-950">
                  <span aria-hidden className="font-display text-[15px] leading-none tracking-[0.08em]">
                    AI
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg leading-none tracking-wide sm:text-xl">Kit builder</p>
                  <p className="mt-1 hidden text-sm text-paper/80 sm:block">
                    Builds a kit from this store only, inside your budget.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close AI kit builder"
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-paper/85 hover:bg-paper/10 hover:text-paper"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <div className="relative min-h-0 flex-1">
                {/* Soft fade at the top so a scrolled message list dissolves under the header
                    instead of being sliced mid-line. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-6 bg-gradient-to-b from-green-900 to-transparent"
                />
                <div ref={bodyRef} className="h-full space-y-4 overflow-y-auto overscroll-contain px-4 py-4">
                {messages.length === 0 && (
                  <div className="space-y-4">
                    <div className="max-w-[92%] rounded-2xl rounded-tl-md border border-paper/10 bg-green-800 px-4 py-3 text-sm leading-relaxed text-paper">
                      Tell me what you train for and your budget. I pick real products from the APEXFIT catalog.
                      Nothing is added to your bag until you confirm.
                    </div>
                    <div>
                      <p className="mb-2 text-sm text-paper/80">Try one of these:</p>
                      <div className="flex flex-wrap gap-2">
                        {QUICK.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => ask(q)}
                            className="min-h-[44px] rounded-full border border-paper/25 px-4 text-sm text-paper hover:border-lime hover:bg-lime/10"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {messages.map((m) => {
                  if (m.role === "user") {
                    return (
                      <div key={m.id} className="flex justify-end">
                        <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-lime px-4 py-2.5 text-sm font-medium text-green-950">
                          {m.text}
                        </div>
                      </div>
                    );
                  }
                  const budget = m.budget ?? 150;
                  const { kit, total } = fitKit(m.items ?? [], budget);
                  const pct = Math.min(100, budget > 0 ? (total / budget) * 100 : 0);
                  return (
                    <div key={m.id} className="space-y-3">
                      <div className="max-w-[92%] rounded-2xl rounded-tl-md border border-paper/10 bg-green-800 px-4 py-3 text-sm leading-relaxed text-paper">
                        {m.text}
                      </div>

                      {kit.length > 0 && (
                        <div className="rounded-2xl border border-paper/10 bg-green-950/60 p-3">
                          <ul className="space-y-3">
                            {kit.map(({ slug, reason, product }) => (
                              <li key={slug} className="flex gap-3">
                                <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-[#E6E8DF]">
                                  <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />
                                </span>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <p className="min-w-0 break-words text-sm font-medium leading-snug text-paper">
                                      {product.name}
                                    </p>
                                    <span className="shrink-0 font-mono text-sm font-semibold text-paper">
                                      {money(product.price)}
                                    </span>
                                  </div>
                                  <p className="mt-0.5 text-xs leading-snug text-paper/80">{reason}</p>
                                </div>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-4">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-paper/85">
                                Kit total <strong className="font-mono font-semibold text-paper">{money(total)}</strong>
                              </span>
                              <span className="font-mono text-paper/85">Budget {money(budget)}</span>
                            </div>
                            <div
                              className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-paper/15"
                              role="progressbar"
                              aria-label="Kit total against budget"
                              aria-valuemin={0}
                              aria-valuemax={budget}
                              aria-valuenow={total}
                            >
                              <div className="h-full rounded-full bg-lime" style={{ width: `${pct}%` }} />
                            </div>
                            <p className="mt-1.5 text-sm font-medium text-lime">
                              {money(Math.max(0, budget - total))} left in your budget
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              askConfirm(
                                kit.map((k) => ({ slug: k.slug, qty: 1 })),
                                "Add this kit to your bag?"
                              )
                            }
                            className="mt-3 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-lime px-5 text-sm font-semibold text-green-950 hover:bg-paper"
                          >
                            Review and add kit
                          </button>
                          <p className="mt-2 text-center text-xs text-paper/80">
                            Opens a confirm dialog. Choose color and size there before anything is added.
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {busy && (
                  <div className="flex items-center gap-2 text-sm text-paper/85" role="status" aria-live="polite">
                    <span className="flex gap-1" aria-hidden>
                      <span className="h-2 w-2 animate-bounce rounded-full bg-lime [animation-delay:-0.2s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-lime [animation-delay:-0.1s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-lime" />
                    </span>
                    Building your kit…
                  </div>
                )}
                </div>
              </div>

              <div className="shrink-0 border-t border-paper/10 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setMessages([]);
                      setInput("");
                    }}
                    className="mb-2 inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-2 text-xs font-medium text-paper/80 hover:text-paper"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                    Start over
                  </button>
                )}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    ask(input);
                  }}
                  className="flex items-center gap-2"
                >
                  <label htmlFor="ai-input" className="sr-only">
                    Describe your kit and budget
                  </label>
                  <input
                    id="ai-input"
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    type="text"
                    autoComplete="off"
                    placeholder='e.g. "running kit under $200"'
                    className="h-12 min-w-0 flex-1 rounded-full border border-paper/20 bg-green-950/60 px-4 text-sm text-paper placeholder:text-paper/65"
                  />
                  <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    aria-label="Send message"
                    className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-lime text-green-950 transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <ArrowUp className="h-5 w-5" aria-hidden />
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
    </motion.div>
  );
}
