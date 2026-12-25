"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Plus } from "lucide-react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { getProduct } from "@/data/products";
import { money } from "@/lib/format";
import { useUI } from "@/lib/store";
import { useReducedMotion } from "@/lib/useReducedMotion";

const COLORWAYS = [
  { name: "Volt", hex: "#C8F23A", image: "/images/hero-sneaker-volt.png" },
  { name: "Crimson", hex: "#E03A4E", image: "/images/hero-sneaker-crimson.png" },
  { name: "Ocean", hex: "#2D7FF9", image: "/images/hero-sneaker-ocean.png" },
];

const PRODUCT = getProduct("volt-racer-01");

// Layout effect on the client so the pinned ScrollTrigger is reverted before React removes the DOM on navigation.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const shoeScrollRef = useRef<HTMLDivElement>(null);
  const shoeBobRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const head1Ref = useRef<HTMLSpanElement>(null);
  const head2Ref = useRef<HTMLSpanElement>(null);
  const giantRef = useRef<HTMLDivElement>(null);
  const calloutRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();
  const askConfirm = useUI((s) => s.askConfirm);
  const colorway = COLORWAYS[index];

  // Mouse tilt (UI state → Framer springs). Disabled for reduced motion.
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 130, damping: 15 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 130, damping: 15 });

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "touch" || reduce) return;
    const r = sectionRef.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onPointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // Idle float + inverse shadow scale. One timeline, paused whenever the hero is not on screen.
      const idle = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 2.4, ease: "sine.inOut" } });
      idle.to(shoeBobRef.current, { y: -14 }, 0).to(shadowRef.current, { scaleX: 0.82, opacity: 0.65 }, 0);

      // Pinned scroll scrub: shoe travels + rotates, lime circle grows behind it.
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=130%",
          pin: true,
          scrub: 0.35,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onToggle: (self) => {
            if (self.isActive) idle.play();
            else idle.pause();
          },
        },
        defaults: { ease: "none" },
      });
      if (!tl.scrollTrigger?.isActive) idle.pause();
      tl.fromTo(
        circleRef.current,
        { scale: 0.12, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.72, ease: "power2.out" },
        0.08
      )
        .fromTo(
          shoeScrollRef.current,
          { xPercent: 10, yPercent: -3, rotate: -12, scale: 1.05 },
          { xPercent: 0, yPercent: 0, rotate: 5, scale: 0.95, duration: 1 },
          0
        )
        .to(giantRef.current, { yPercent: -24, scale: 1.05, duration: 1 }, 0)
        .to(head1Ref.current, { xPercent: -18, yPercent: -16, opacity: 0.22, duration: 0.92 }, 0.04)
        .to(head2Ref.current, { xPercent: 12, yPercent: 18, opacity: 0.22, duration: 0.92 }, 0.04)
        .to(calloutRef.current, { opacity: 0, y: -12, duration: 0.3 }, 0)
        .to(".hero-bottom", { opacity: 0.25, y: 10, duration: 0.35 }, 0.2);

      return () => {
        idle.kill();
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      aria-label="Volt Racer 01 — featured sneaker"
      className="relative h-[100svh] min-h-[620px] w-full overflow-x-clip bg-paper"
    >
      <noscript>
        <style>{`.hero-circle{opacity:1!important;transform:none!important}`}</style>
      </noscript>

      {/* Giant outlined type behind everything */}
      <div
        ref={giantRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
      >
        <span className="select-none whitespace-nowrap font-display text-[21.5vw] leading-none tracking-tight outline-type">
          GEAR UP
        </span>
      </div>

      {/* Lime circle that grows behind the shoe */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[56%] z-0 h-[70vw] w-[70vw] max-h-[480px] max-w-[480px] min-h-[230px] min-w-[230px] -translate-x-1/2 -translate-y-1/2 sm:left-[61%] sm:top-[52%] sm:h-[40vw] sm:w-[40vw]"
      >
        <div ref={circleRef} className="hero-circle h-full w-full rounded-full bg-lime will-change-transform" />
      </div>

      {/* Headline */}
      <h1 className="absolute left-5 top-[13svh] z-20 max-w-[92vw] text-ink sm:left-8 sm:top-[19svh] md:left-10">
        <span
          ref={head1Ref}
          className="block font-display text-[clamp(2.9rem,8.6vw,7.6rem)] uppercase leading-[0.9] tracking-tight will-change-transform"
        >
          <span className="word-reveal">
            <span style={{ ["--d" as string]: "0.06s" }}>Light</span>
          </span>{" "}
          <span className="word-reveal">
            <span style={{ ["--d" as string]: "0.18s" }}>on</span>
          </span>
        </span>
        <span
          ref={head2Ref}
          className="mt-1 block font-serif text-[clamp(3.3rem,9.6vw,8.4rem)] font-normal italic leading-[0.95] tracking-normal text-green-800 will-change-transform"
        >
          <span className="word-reveal">
            <span style={{ ["--d" as string]: "0.32s" }}>your</span>
          </span>{" "}
          <span className="word-reveal">
            <span style={{ ["--d" as string]: "0.46s" }}>feet.</span>
          </span>
        </span>
      </h1>

      {/* Spec callout: dot + leader + mono text (visible on mobile too) */}
      <div
        ref={calloutRef}
        className="absolute right-4 top-[9.5svh] z-30 flex items-center gap-2 sm:right-[8%] sm:top-[24%] sm:gap-3"
      >
        <span className="rounded-full border border-ink/10 bg-paper/95 px-3 py-1.5 font-mono text-[11px] font-medium text-ink sm:text-xs">
          228 g / Knit upper
        </span>
        <span aria-hidden className="hidden h-px w-14 bg-ink/45 sm:block" />
        <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-green-700 ring-4 ring-lime" />
      </div>

      {/* Sneaker cutout */}
      <div className="pointer-events-none absolute left-1/2 top-[57%] z-10 w-[88vw] max-w-[620px] -translate-x-1/2 -translate-y-1/2 sm:left-[62%] sm:top-[52%] sm:w-[48vw]">
        <div className="relative">
          <motion.div
            style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
            className="[transform-style:preserve-3d]"
          >
            <div ref={shoeScrollRef} className="will-change-transform">
              <div ref={shoeBobRef} className="will-change-transform">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={colorway.name}
                    initial={{ opacity: 0, x: 26, scale: 0.94 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -22, scale: 0.95 }}
                    transition={{ duration: 0.24, ease: "easeOut" }}
                  >
                    <Image
                      src={colorway.image}
                      alt={`Volt Racer 01 sneaker in ${colorway.name}`}
                      width={975}
                      height={485}
                      priority
                      sizes="(min-width: 640px) 48vw, 88vw"
                      draggable={false}
                      className="h-auto w-full select-none"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
          {/* Ground shadow */}
          <div
            ref={shadowRef}
            aria-hidden
            className="absolute bottom-[1%] left-1/2 h-[5%] w-[56%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(closest-side,rgba(4,18,11,0.34),rgba(4,18,11,0))]"
          />
        </div>
      </div>

      {/* Bottom bar: product + price + add | colorway dots. On phones it sits above the AI button so the two never overlap. */}
      <div className="hero-bottom absolute inset-x-4 bottom-[calc(8.5svh+5.5rem)] z-30 flex items-end justify-between gap-3 sm:inset-x-8 sm:bottom-[9svh] lg:inset-x-10">
        <div className="max-w-[62vw] rounded-2xl border border-ink/10 bg-paper/95 px-4 py-3 sm:max-w-xs sm:border-0 sm:bg-transparent sm:p-0">
          <p className="font-display text-xl leading-none tracking-wide text-ink sm:text-2xl">
            {PRODUCT?.name ?? "Volt Racer 01"}
          </p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="font-mono text-lg font-semibold text-ink">
              {money(PRODUCT?.price ?? 99)}
            </span>
            {PRODUCT?.wasPrice && (
              <span className="font-mono text-sm text-ink/65 line-through">{money(PRODUCT.wasPrice)}</span>
            )}
            <span className="text-xs font-medium text-green-700">Knit runner</span>
          </div>
          <button
            type="button"
            onClick={() =>
              askConfirm(
                [{ slug: "volt-racer-01", color: colorway.name, qty: 1 }],
                "Add to bag?"
              )
            }
            className="mt-3 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-green-950 transition hover:bg-green-950 hover:text-lime"
          >
            <Plus className="h-4 w-4" aria-hidden />
            Add to bag
          </button>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span className="rounded-full bg-paper/95 px-2.5 py-1 text-xs font-medium text-ink/80">
            Colorway: <span className="font-semibold text-ink">{colorway.name}</span>
          </span>
          <div className="flex items-center gap-1" role="group" aria-label="Choose colorway">
            {COLORWAYS.map((c, i) => {
              const selected = i === index;
              return (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={selected}
                  aria-label={`${c.name} colorway`}
                  title={c.name}
                  onClick={() => setIndex(i)}
                  className="grid h-11 w-11 place-items-center rounded-full"
                >
                  <span
                    aria-hidden
                    className={`block h-7 w-7 rounded-full border-2 border-paper shadow-[0_2px_8px_rgba(4,18,11,0.35)] transition ${
                      selected ? "ring-2 ring-green-700 ring-offset-2 ring-offset-paper" : "opacity-85 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
