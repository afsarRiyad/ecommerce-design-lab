"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { getProduct } from "@/data/products";
import { wardrobeItems } from "@/data/wardrobe";
import { money } from "@/lib/format";
import { SPRING_CARD } from "@/lib/motion";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { useUI } from "@/lib/store";
import { useDismiss } from "@/lib/useBodyLock";
import Reveal from "@/components/ui/Reveal";
import { useReducedMotion } from "@/lib/useReducedMotion";

const TOTAL = wardrobeItems.length;

export default function Wardrobe() {
  const cabinetRef = useRef<HTMLDivElement>(null);
  const leftDoorRef = useRef<HTMLDivElement>(null);
  const rightDoorRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const garmentRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const askConfirm = useUI((s) => s.askConfirm);
  const reduce = useReducedMotion();

  useEffect(() => {
    const cabinet = cabinetRef.current;
    if (!cabinet) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: cabinet,
          start: "top 84%",
          end: "top 30%",
          scrub: 0.35,
          invalidateOnRefresh: true,
        },
        defaults: { ease: "none" },
      });
      tl.fromTo(leftDoorRef.current, { rotateY: 0 }, { rotateY: -104, duration: 1 }, 0).fromTo(
        rightDoorRef.current,
        { rotateY: 0 },
        { rotateY: 104, duration: 1 },
        0
      );
      // Pause the CSS sway while the cabinet is off screen.
      const vis = ScrollTrigger.create({
        trigger: cabinet,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => cabinet.classList.toggle("sway-paused", !self.isActive),
      });
      return () => {
        cabinet.classList.remove("sway-paused");
        vis.kill();
      };
    });
    return () => mm.revert();
  }, []);

  const closeDetail = useCallback(() => {
    setSelected((cur) => {
      if (cur !== null) {
        const btn = garmentRefs.current[cur];
        requestAnimationFrame(() => btn?.focus({ preventScroll: true }));
      }
      return null;
    });
  }, []);

  const step = useCallback((dir: number) => {
    setSelected((cur) => (cur === null ? cur : (cur + dir + TOTAL) % TOTAL));
  }, []);

  useDismiss(detailRef, closeDetail, selected !== null);

  // Esc on the cabinet keyboard region too
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (selected === null) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  const item = selected !== null ? wardrobeItems[selected] : null;
  const product = item ? getProduct(item.slug) : null;

  return (
    <section className="on-dark overflow-x-clip bg-green-900 py-20 text-paper sm:py-28" aria-labelledby="wardrobe-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-10 flex flex-col gap-3 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <h2 id="wardrobe-title" className="font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">
            The wardrobe
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-paper/85">
            Real pieces from this season&apos;s kit, hung and ready. Scroll to open the doors, then pull one out to
            see the details.
          </p>
        </Reveal>

        <div
          ref={cabinetRef}
          className="wardrobe-stage relative mx-auto h-[560px] w-full max-w-5xl sm:h-[600px] md:h-[640px]"
          onKeyDown={onKeyDown}
        >
          <noscript>
            <style>{`.wardrobe-door{display:none!important}`}</style>
          </noscript>

          {/* Cabinet carcass + interior */}
          <div className="wood-frame absolute inset-0 rounded-[4px] p-[14px] shadow-[0_50px_90px_-36px_rgba(0,0,0,0.75)] sm:p-[18px]">
            <div className="wardrobe-interior relative h-full w-full overflow-hidden rounded-[2px] shadow-[inset_0_0_46px_rgba(0,0,0,0.65)]">
              {/* rails: one on tablet and up, two rows on phones */}
              <div aria-hidden className="absolute inset-x-4 top-[12%] z-[1] sm:inset-x-8">
                <span className="block h-1.5 w-full rounded-full bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-[0_8px_10px_rgba(0,0,0,0.45)]" />
              </div>
              <div aria-hidden className="absolute inset-x-4 top-[298px] z-[1] sm:hidden">
                <span className="block h-1.5 w-full rounded-full bg-gradient-to-b from-zinc-300 via-zinc-500 to-zinc-700 shadow-[0_8px_10px_rgba(0,0,0,0.45)]" />
              </div>

              {/* hanging garments: 3 x 2 on phones, one row from 640px up */}
              <div
                role="list"
                aria-label="Garments in the wardrobe"
                className="no-scrollbar relative grid h-full grid-cols-3 grid-rows-2 gap-x-1 px-2 pt-16 sm:absolute sm:inset-x-0 sm:top-[calc(12%_-_5px)] sm:flex sm:h-auto sm:items-start sm:justify-around sm:gap-0 sm:overflow-visible sm:px-6 sm:pt-0"
              >
                {wardrobeItems.map((w, i) => {
                  const pulled = selected === i;
                  const dim = hovered !== null && hovered !== i && selected === null;
                  const lifted = hovered === i && selected === null;
                  return (
                    <button
                      key={w.id}
                      ref={(el) => {
                        garmentRefs.current[i] = el;
                      }}
                      type="button"
                      role="listitem"
                      aria-label={`${w.label}, ${w.color}, ${money(w.price)}. Pull out for details`}
                      onMouseEnter={() => setHovered(i)}
                      onMouseLeave={() => setHovered((h) => (h === i ? null : h))}
                      onFocus={() => setHovered(i)}
                      onBlur={() => setHovered((h) => (h === i ? null : h))}
                      onClick={() => setSelected(i)}
                      className="group relative flex w-full flex-col items-center rounded-md outline-offset-4 transition-opacity duration-300 sm:w-[15.5%]"
                      style={{
                        opacity: selected !== null ? (pulled ? 0 : 0.35) : dim ? 0.8 : 1,
                        pointerEvents: selected !== null ? "none" : undefined,
                      }}
                    >
                      {/* hanger hook */}
                      <span aria-hidden className="pointer-events-none -mb-0.5 block">
                        <svg width="36" height="24" viewBox="0 0 36 24" fill="none">
                          <path
                            d="M18 1c0 4-6 4-6 8 0 2.6 3.4 3.6 6 4M2 22l16-9 16 9"
                            stroke="#C3C9CE"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>

                      <motion.span
                        animate={reduce ? undefined : { y: lifted ? -10 : 0, scale: lifted ? 1.05 : 1 }}
                        transition={SPRING_CARD}
                        className="garment-sway block w-full"
                        style={{
                          ["--sway" as string]: `${3.4 + (i % 3) * 0.45}s`,
                          ["--sway-delay" as string]: `${i * -0.7}s`,
                        }}
                      >
                        <motion.span
                          layoutId={pulled ? undefined : `garment-img-${w.id}`}
                          transition={SPRING_CARD}
                          className="relative block h-[clamp(104px,27vw,138px)] w-full sm:h-[clamp(126px,18vw,230px)]"
                        >
                          <Image
                            src={w.image}
                            alt=""
                            fill
                            sizes="(min-width: 640px) 16vw, 31vw"
                            className="object-contain object-top drop-shadow-[0_16px_14px_rgba(0,0,0,0.5)]"
                          />
                        </motion.span>
                      </motion.span>

                      {/* label with strong scrim */}
                      <span className="pointer-events-none mt-1 block w-full rounded-lg bg-gradient-to-t from-green-950/95 via-green-950/70 to-green-950/0 px-1.5 pb-2 pt-5 text-center">
                        <span className="block text-[11px] font-semibold leading-tight text-paper sm:text-xs">
                          {w.label}
                        </span>
                        <span className="block font-mono text-[10px] leading-tight text-paper/90 sm:text-[11px]">
                          {money(w.price)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Doors (direct children of the perspective stage) */}
          <div
            ref={leftDoorRef}
            aria-hidden
            className="wardrobe-door wardrobe-door-left wood-door absolute left-0 top-0 z-[2] h-full w-1/2 origin-left rounded-l-[4px] shadow-[inset_-10px_0_16px_rgba(0,0,0,0.35)]"
          >
            <span className="absolute right-3 top-1/2 h-16 w-2 -translate-y-1/2 rounded-full bg-gradient-to-b from-amber-100 via-amber-400 to-amber-700 shadow-[0_2px_6px_rgba(0,0,0,0.5)]" />
          </div>
          <div
            ref={rightDoorRef}
            aria-hidden
            className="wardrobe-door wardrobe-door-right wood-door absolute right-0 top-0 z-[2] h-full w-1/2 origin-right rounded-r-[4px] shadow-[inset_10px_0_16px_rgba(0,0,0,0.35)]"
          >
            <span className="absolute left-3 top-1/2 h-16 w-2 -translate-y-1/2 rounded-full bg-gradient-to-b from-amber-100 via-amber-400 to-amber-700 shadow-[0_2px_6px_rgba(0,0,0,0.5)]" />
          </div>

          {/* Pulled-to-front detail overlay */}
          <AnimatePresence>
            {selected !== null && item && (
              <motion.div
                key="wardrobe-detail"
                ref={detailRef}
                role="dialog"
                aria-modal="false"
                aria-label={`${item.label} details`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onPanEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 60) step(info.offset.x < 0 ? 1 : -1);
                }}
                className="absolute inset-0 z-40 flex flex-col overflow-hidden rounded-[4px] bg-green-950/[0.94] backdrop-blur-sm sm:flex-row"
              >
                {/* garment pulled forward */}
                <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 pt-4 sm:p-6">
                  <motion.div
                    key={item.id}
                    layoutId={`garment-img-${item.id}`}
                    transition={SPRING_CARD}
                    className="relative h-[80%] w-full max-w-[300px]"
                  >
                    <Image
                      src={item.image}
                      alt={`${item.label} in ${item.color}`}
                      fill
                      sizes="(min-width: 640px) 36vw, 80vw"
                      className="object-contain drop-shadow-[0_28px_30px_rgba(0,0,0,0.55)]"
                    />
                  </motion.div>
                </div>

                {/* detail card */}
                <div className="flex max-h-[56%] min-h-0 shrink-0 flex-col overflow-y-auto border-t border-paper/10 p-5 sm:max-h-none sm:w-[44%] sm:border-l sm:border-t-0 sm:p-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 pr-1">
                      <p className="text-sm text-paper/80">{item.color} colorway</p>
                      <h3 className="mt-0.5 font-display text-2xl leading-tight tracking-wide text-paper sm:text-3xl">
                        {item.label}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={closeDetail}
                      aria-label="Close garment details"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-paper/85 hover:bg-paper/10 hover:text-paper"
                    >
                      <X className="h-5 w-5" aria-hidden />
                    </button>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-paper/85">
                    {item.note}
                    {product ? ` ${product.blurb}` : ""}
                  </p>

                  <div className="mt-4 flex items-baseline gap-3">
                    <span className="font-mono text-2xl font-semibold text-paper">{money(item.price)}</span>
                    {item.wasPrice && (
                      <span className="font-mono text-base text-paper/70 line-through">{money(item.wasPrice)}</span>
                    )}
                  </div>

                  <div className="mt-5 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        askConfirm(
                          [{ slug: item.slug, color: item.color, qty: 1 }],
                          "Add to bag?"
                        )
                      }
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-green-950 transition hover:bg-paper"
                    >
                      <Plus className="h-4 w-4" aria-hidden />
                      Add to bag
                    </button>
                    <Link
                      href={`/product/${item.slug}`}
                      className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-paper/30 px-5 text-sm font-semibold text-paper transition hover:border-lime hover:text-lime"
                    >
                      View product page
                    </Link>
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => step(-1)}
                      aria-label="Previous garment"
                      className="grid h-11 w-11 place-items-center rounded-full border border-paper/25 text-paper hover:border-lime hover:text-lime"
                    >
                      <ChevronLeft className="h-5 w-5" aria-hidden />
                    </button>
                    <span className="font-mono text-xs text-paper/80">
                      {selected + 1} / {TOTAL}
                    </span>
                    <button
                      type="button"
                      onClick={() => step(1)}
                      aria-label="Next garment"
                      className="grid h-11 w-11 place-items-center rounded-full border border-paper/25 text-paper hover:border-lime hover:text-lime"
                    >
                      <ChevronRight className="h-5 w-5" aria-hidden />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p className="mt-5 text-center text-sm text-paper/80">
          Tap or click a garment to pull it out. Swipe, use the arrows, or press Esc to close.
        </p>
      </div>
    </section>
  );
}
