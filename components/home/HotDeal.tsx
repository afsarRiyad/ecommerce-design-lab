"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { getProduct } from "@/data/products";
import { money, pctOff } from "@/lib/format";
import { useUI } from "@/lib/store";
import Reveal from "@/components/ui/Reveal";

const DEAL_SLUGS = ["volt-racer-01", "drift-bomber-jacket", "flow-seamless-leggings", "apex-fleece-hoodie"];
const DEAL_WINDOW = 5 * 3600 + 42 * 60;

function formatClock(total: number) {
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
}

export default function HotDeal() {
  const deals = useMemo(
    () => DEAL_SLUGS.map((slug) => getProduct(slug)).filter((p): p is NonNullable<typeof p> => !!p),
    []
  );
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [clock, setClock] = useState<string | null>(null);
  const askConfirm = useUI((s) => s.askConfirm);
  const deal = deals[index];
  const off = deal ? pctOff(deal.price, deal.wasPrice) : null;

  useEffect(() => {
    let remaining = DEAL_WINDOW;
    setClock(formatClock(remaining));
    const id = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) remaining = DEAL_WINDOW;
      setClock(formatClock(remaining));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const go = useCallback(
    (delta: number) => {
      setDir(delta);
      setIndex((i) => (i + delta + deals.length) % deals.length);
    },
    [deals.length]
  );

  if (!deal) return null;

  return (
    <section className="relative overflow-x-clip bg-paper py-20 sm:py-28" aria-labelledby="hot-deal-title">
      {/* Diagonal dark panel (desktop) */}
      <div
        aria-hidden
        className="absolute inset-y-0 right-0 hidden w-[64%] bg-green-900 [clip-path:polygon(18%_0,100%_0,100%_100%,0_100%)] lg:block"
      />
      {/* Diagonal lime stripe crossing behind the product */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-[-10%] top-1/2 hidden h-24 w-[62%] -translate-y-1/2 -rotate-6 bg-lime/85 sm:block"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <h2 id="hot-deal-title" className="font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-6xl">
            Hot Deal
          </h2>
        </Reveal>

        <div
          className="mt-8 grid items-center gap-10 lg:mt-4 lg:grid-cols-2 lg:gap-6"
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label="Hot deal products"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") {
              e.preventDefault();
              go(1);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              go(-1);
            }
          }}
        >
          {/* Product visual */}
          <div className="relative mx-auto w-full max-w-[440px] lg:mx-0">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={deal.slug}
                custom={dir}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -60) go(1);
                  else if (info.offset.x > 60) go(-1);
                }}
                initial={{ opacity: 0, x: dir * 46, rotate: dir * 3 }}
                animate={{ opacity: 1, x: 0, rotate: -5 }}
                exit={{ opacity: 0, x: dir * -46, rotate: dir * -3 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="relative mx-auto aspect-[4/5] w-[76%] max-w-[340px] cursor-grab touch-pan-y overflow-hidden rounded-2xl border-4 border-paper bg-[#E6E8DF] shadow-[0_36px_70px_-30px_rgba(4,18,11,0.6)] active:cursor-grabbing"
              >
                <Image
                  src={deal.image}
                  alt={deal.name}
                  fill
                  sizes="(min-width: 1024px) 28vw, 70vw"
                  draggable={false}
                  className="object-cover"
                />
                {off !== null && (
                  <span className="absolute left-3 top-3 rounded-full bg-lime px-3 py-1 font-mono text-sm font-bold text-green-950">
                    −{off}%
                  </span>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Deal info */}
          <div className="relative">
            <AnimatePresence mode="wait" initial={false} custom={dir}>
              <motion.div
                key={deal.slug}
                custom={dir}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.24, ease: "easeOut" }}
              >
                <p className="font-mono text-sm font-medium text-green-700 lg:text-lime">
                  {deal.category === "gear" ? "Gear" : deal.category[0].toUpperCase() + deal.category.slice(1)} ·{" "}
                  {deal.rating.toFixed(1)} ★ from {deal.reviews} reviews
                </p>
                <h3 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl lg:text-paper">
                  {deal.name}
                </h3>

                <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
                  <span className="font-display text-[clamp(4.2rem,9vw,8.5rem)] leading-[0.82] tracking-tight text-ink lg:text-lime">
                    {money(deal.price)}
                  </span>
                  {deal.wasPrice && (
                    <span className="mb-2 font-mono text-xl text-ink/65 line-through lg:text-paper/70">
                      {money(deal.wasPrice)}
                    </span>
                  )}
                </div>

                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink/75 lg:text-paper/85">{deal.blurb}</p>
              </motion.div>
            </AnimatePresence>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-4">
              <div className="inline-flex items-center gap-3 rounded-full border border-ink/15 px-4 py-2 lg:border-paper/25">
                <span className="text-sm text-ink/75 lg:text-paper/80">Deal ends in</span>
                <span className="font-mono text-lg font-semibold tabular-nums text-ink lg:text-paper">
                  {clock ?? "--:--:--"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label="Previous deal"
                  className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 text-ink hover:border-green-700 hover:text-green-700 lg:border-paper/25 lg:text-paper lg:hover:border-lime lg:hover:text-lime"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Next deal"
                  className="grid h-11 w-11 place-items-center rounded-full border border-ink/15 text-ink hover:border-green-700 hover:text-green-700 lg:border-paper/25 lg:text-paper lg:hover:border-lime lg:hover:text-lime"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => askConfirm([{ slug: deal.slug, qty: 1 }], "Add to bag?")}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-green-950 px-7 text-sm font-semibold text-paper transition hover:bg-green-800 lg:bg-lime lg:text-green-950 lg:hover:bg-paper"
              >
                <Plus className="h-4 w-4" aria-hidden />
                Add to bag
              </button>
              <span className="font-mono text-sm text-ink/70 lg:text-paper/80">
                {index + 1} of {deals.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
