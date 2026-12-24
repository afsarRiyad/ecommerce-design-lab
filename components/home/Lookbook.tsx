"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { CATEGORY_LABELS, getProduct, type Product } from "@/data/products";
import { gsap, type ScrollTrigger } from "@/lib/gsap";

interface Look {
  slug: string;
  model: string;
  look: string;
}

/** Real model photos, each paired with a top product. Showcase only: no prices, no buying. */
const LOOKS: Look[] = [
  { slug: "volt-racer-01", model: "/images/athlete-run.jpg", look: "Track day" },
  { slug: "apex-fleece-hoodie", model: "/images/hoodie-green.jpg", look: "Off duty" },
  { slug: "breeze-training-top", model: "/images/training-top.jpg", look: "Studio session" },
  { slug: "flow-seamless-leggings", model: "/images/leggings.jpg", look: "Leg day" },
  { slug: "hex-dumbbell-set", model: "/images/athlete-gym.jpg", look: "Strength block" },
];

/** Master scrub timeline phases, as a share of the section's whole pass through the viewport. */
const ENTER_END = 0.27;
const TRAVEL_END = 0.69;
const TRAVEL = TRAVEL_END - ENTER_END;
const REST_ROT = -8;

// Layout effect on the client so the scrubbed timeline is reverted before React removes the DOM on navigation.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

interface Cfg {
  trackDx: number;
  trackDy: number;
  prodFromX: number;
  prodFromY: number;
  textX: number;
  textY: number;
  outlineFrom: number;
  outlineRest: number;
  outlineTravel: number;
  outlineExit: number;
  driftX: number;
  driftY: number;
  exitX: number;
  exitY: number;
  /** Blur reads well on desktop but is a GPU tax on phones, so the mobile config turns it off. */
  blur: boolean;
}

const DESKTOP: Cfg = {
  trackDx: 340,
  trackDy: 300,
  prodFromX: 430,
  prodFromY: 470,
  textX: 320,
  textY: 56,
  outlineFrom: 980,
  outlineRest: -14,
  outlineTravel: -84,
  outlineExit: -640,
  driftX: 38,
  driftY: 28,
  exitX: 120,
  exitY: 100,
  blur: true,
};

const MOBILE: Cfg = {
  trackDx: 70,
  trackDy: 105,
  prodFromX: 70,
  prodFromY: 170,
  textX: 120,
  textY: 36,
  outlineFrom: 300,
  outlineRest: -8,
  outlineTravel: -36,
  outlineExit: -220,
  driftX: 10,
  driftY: 8,
  exitX: 30,
  exitY: 34,
  blur: false,
};

/**
 * Pose for a card d = cardIndex - carouselPosition.
 * d = 0 is the front look; d > 0 waits / enters from the top-left; d < 0 slides out to the bottom-right.
 */
function trackPose(d: number, dx: number, dy: number, blur = true) {
  if (d <= 0) {
    const w = Math.min(1, -d);
    return {
      x: dx * w,
      y: dy * w,
      rotation: REST_ROT - 14 * w,
      scale: 1 - 0.26 * w,
      opacity: 1 - w,
      filter: blur && w < 1 ? `blur(${(5 * w).toFixed(2)}px)` : "none",
      zIndex: 20 - Math.round(w * 10),
    };
  }
  const v = Math.min(1, d);
  return {
    x: -dx * v,
    y: -dy * v,
    rotation: REST_ROT - 10 * v,
    scale: 1 - 0.2 * v,
    opacity: d >= 1 ? 0 : Math.max(0, Math.min(1, (1 - v) * 1.6)),
    filter: blur && d < 1 ? `blur(${(4 * v).toFixed(2)}px)` : "none",
    zIndex: 20 - Math.round(v * 10),
  };
}

interface ResolvedLook extends Look {
  product: Product;
}

export default function Lookbook() {
  const looks = useMemo(
    () =>
      LOOKS.map((l) => {
        const product = getProduct(l.slug);
        return product ? { ...l, product } : null;
      }).filter((l): l is ResolvedLook => !!l),
    []
  );
  const total = looks.length;
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState<"static" | "scrub">("static");

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<HTMLDivElement>(null);
  const driftRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const stripeRef = useRef<HTMLSpanElement>(null);
  const infoSwapRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);

  const proxy = useRef({ p: 0 });
  const trackRef = useRef({ dx: DESKTOP.trackDx, dy: DESKTOP.trackDy, blur: DESKTOP.blur });
  const stRef = useRef<ScrollTrigger | null>(null);
  const dirRef = useRef(1);
  const swappedRef = useRef(0);
  const dragX = useRef<number | null>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  const look = looks[index];

  // Scrub timeline: entrance, travel (carousel swaps + drift) and exit, all tied to scroll.
  // No pin: the page keeps scrolling at normal speed while the section passes through the viewport.
  useIsoLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mm = gsap.matchMedia();

    const build = (cfg: Cfg) => {
      const cards = cardRefs.current;
      trackRef.current = { dx: cfg.trackDx, dy: cfg.trackDy, blur: cfg.blur };
      // Every look's description is stacked in the same grid cell (only the active one is visible),
      // so all looks share one class-based target list and the section never changes height mid-scroll.
      const cats = Array.from(section.querySelectorAll<HTMLElement>(".lb-cat"));
      const names = Array.from(section.querySelectorAll<HTMLElement>(".lb-name"));
      const blurbs = Array.from(section.querySelectorAll<HTMLElement>(".lb-blurb"));

      const apply = (p: number) => {
        cards.forEach((el, i) => {
          if (el) gsap.set(el, trackPose(i - p, cfg.trackDx, cfg.trackDy, cfg.blur));
        });
        const next = Math.min(total - 1, Math.max(0, Math.round(p)));
        setIndex((prev) => {
          if (prev === next) return prev;
          dirRef.current = next > prev ? 1 : -1;
          return next;
        });
      };

      proxy.current.p = 0;
      setMode("scrub");
      apply(0);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: 1.55,
          invalidateOnRefresh: true,
        },
      });

      // 1. Entrance: diagonal slash wipe, background type, look photo fly-in, description parts
      if (bgRef.current)
        tl.fromTo(
          bgRef.current,
          { clipPath: "polygon(0% 100%, 0% 100%, 0% 100%, 0% 100%)" },
          { clipPath: "polygon(0% 0%, 100% 0%, 112% 100%, -12% 100%)", ease: "power2.out", duration: ENTER_END },
          0
        );
      if (outlineRef.current)
        tl.fromTo(outlineRef.current, { x: cfg.outlineFrom }, { x: cfg.outlineRest, ease: "power3.out", duration: 0.28 }, 0);
      if (driftRef.current)
        tl.fromTo(
          driftRef.current,
          { x: cfg.prodFromX, y: cfg.prodFromY, rotation: -10, scale: 0.8 },
          { x: 0, y: 0, rotation: 0, scale: 1, ease: "power3.out", duration: 0.27 },
          0.03
        );
      if (shadowRef.current)
        tl.fromTo(
          shadowRef.current,
          { x: cfg.prodFromX * 1.15, y: cfg.prodFromY * 1.15, scale: 0.55, opacity: 0 },
          { x: 0, y: 0, scale: 1, opacity: 1, ease: "power3.out", duration: 0.27 },
          0.04
        );
      if (stripeRef.current)
        tl.fromTo(stripeRef.current, { scaleX: 0 }, { scaleX: 1, ease: "power3.out", duration: 0.14 }, 0.14);

      const parts: Array<{ els: HTMLElement[]; at: number; x: number; y: number }> = [
        { els: cats, at: 0.1, x: cfg.textX * 0.8, y: cfg.textY * 0.9 },
        { els: names, at: 0.13, x: cfg.textX, y: cfg.textY },
        { els: blurbs, at: 0.18, x: cfg.textX * 0.7, y: cfg.textY * 0.8 },
      ];
      parts.forEach((p) => {
        if (p.els.length)
          tl.fromTo(
            p.els,
            { x: -p.x, y: p.y, skewX: -12, opacity: 0 },
            { x: 0, y: 0, skewX: 0, opacity: 1, ease: "power3.out", duration: 0.14 },
            p.at
          );
      });
      if (controlsRef.current)
        tl.fromTo(
          controlsRef.current,
          { opacity: 0, x: -cfg.textX * 0.5, y: 12 },
          { opacity: 1, x: 0, y: 0, ease: "power3.out", duration: 0.08 },
          0.22
        );
      if (ctaRef.current)
        tl.fromTo(
          ctaRef.current,
          { opacity: 0, x: -cfg.textX * 0.5 },
          { opacity: 1, x: 0, ease: "power3.out", duration: 0.08 },
          0.25
        );

      // 2. Travel: looks slide past each other on the diagonal while the user scrolls + slow drift
      tl.to(proxy.current, { p: total - 1, duration: TRAVEL, ease: "none", onUpdate: () => apply(proxy.current.p) }, ENTER_END);
      if (driftRef.current)
        tl.to(driftRef.current, { x: -cfg.driftX, y: -cfg.driftY, rotation: -3, ease: "power2.inOut", duration: TRAVEL }, ENTER_END);
      if (shadowRef.current)
        tl.to(
          shadowRef.current,
          { x: cfg.driftX * 0.7, y: cfg.driftY * 0.7, scale: 1.12, opacity: 0.82, ease: "power2.inOut", duration: TRAVEL },
          ENTER_END
        );
      if (outlineRef.current)
        tl.to(outlineRef.current, { x: cfg.outlineTravel, ease: "power2.inOut", duration: TRAVEL }, ENTER_END);
      if (stripeRef.current)
        tl.to(stripeRef.current, { x: cfg.driftX * 2, ease: "power2.inOut", duration: TRAVEL }, ENTER_END);
      if (names.length) tl.to(names, { y: -8, ease: "power2.inOut", duration: TRAVEL }, ENTER_END);

      // 3. Exit: card keeps drifting up-left, description and background type leave at other speeds
      const exitDur = 1 - TRAVEL_END;
      const ex = { ease: "power2.inOut", duration: exitDur };
      if (driftRef.current)
        tl.to(driftRef.current, { x: -cfg.driftX - cfg.exitX, y: -cfg.driftY - cfg.exitY, rotation: -6, ...ex }, TRAVEL_END);
      if (shadowRef.current)
        tl.to(
          shadowRef.current,
          { x: cfg.driftX * 0.7 + cfg.exitX * 0.6, y: cfg.driftY * 0.7 + cfg.exitY * 0.6, scale: 1.24, opacity: 0.4, ...ex },
          TRAVEL_END
        );
      if (outlineRef.current) tl.to(outlineRef.current, { x: cfg.outlineExit, ...ex }, TRAVEL_END);
      if (cats.length) tl.to(cats, { x: -24, y: -10, opacity: 0.25, ...ex }, TRAVEL_END);
      if (names.length) tl.to(names, { x: -44, y: -22, ...ex }, TRAVEL_END);
      if (blurbs.length) tl.to(blurbs, { x: -36, y: -26, opacity: 0.2, ...ex }, TRAVEL_END);
      if (controlsRef.current) tl.to(controlsRef.current, { x: -30, opacity: 0.3, ...ex }, TRAVEL_END);
      if (ctaRef.current) tl.to(ctaRef.current, { x: -40, opacity: 0.3, ...ex }, TRAVEL_END);

      stRef.current = tl.scrollTrigger ?? null;

      return () => {
        stRef.current = null;
        tl.kill();
        setMode("static");
      };
    };

    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => build(DESKTOP));
    mm.add("(max-width: 1023px) and (prefers-reduced-motion: no-preference)", () => build(MOBILE));
    return () => mm.revert();
  }, [total]);

  // React clears inline styles only when the style prop changes (static → scrub). Index changes don't touch the cards,
  // so re-applying the poses on every look change was wasted work mid-scroll.
  useIsoLayoutEffect(() => {
    if (mode !== "scrub") return;
    const p = proxy.current.p;
    const { dx, dy, blur } = trackRef.current;
    cardRefs.current.forEach((el, i) => {
      if (el) gsap.set(el, trackPose(i - p, dx, dy, blur));
    });
  }, [mode]);

  // Cursor-follow lean: the whole carousel column tilts a couple of degrees toward the pointer,
  // trailing slightly behind it (slow ease) so it reads as weight rather than locked to the mouse.
  // Lives on its own wrapper so it never fights the scrub timeline's x/y on the card stack.
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const section = sectionRef.current;
    const el = tiltRef.current;
    if (!section || !el) return;
    const base = { transformPerspective: 900, transformOrigin: "50% 50%", overwrite: "auto" as const };
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = section.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        const x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
        const y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
        gsap.to(el, { ...base, rotateY: x * 4, rotateX: -y * 3, duration: 0.9, ease: "power2.out" });
      });
    };
    const onLeave = () => {
      gsap.to(el, { ...base, rotateY: 0, rotateX: 0, duration: 1.1, ease: "power2.out" });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  // Info swap: a quick diagonal slide + skew, synced with the look photo arriving.
  useEffect(() => {
    if (mode !== "scrub" || index === swappedRef.current) return;
    swappedRef.current = index;
    const el = infoSwapRef.current;
    if (!el) return;
    const d = dirRef.current;
    gsap.fromTo(
      el,
      { x: -d * 70, y: -d * 84, skewX: -d * 9, opacity: 0 },
      { x: 0, y: 0, skewX: 0, opacity: 1, duration: 0.34, ease: "power3.out", overwrite: "auto" }
    );
  }, [index, mode]);

  const goTo = useCallback(
    (target: number) => {
      const next = Math.min(total - 1, Math.max(0, target));
      if (next === index) return;
      const st = stRef.current;
      if (mode === "scrub" && st) {
        // Scrubbed mode: the page scroll position owns the carousel, so move the scroll to that step.
        const span = st.end - st.start;
        const t0 = st.start + span * ENTER_END;
        const t1 = st.start + span * TRAVEL_END;
        const top = t0 + ((t1 - t0) * next) / (total - 1);
        window.scrollTo({ top: Math.round(top), behavior: "smooth" });
      } else {
        dirRef.current = next > index ? 1 : -1;
        setIndex(next);
      }
    },
    [index, mode, total]
  );

  const step = useCallback((delta: number) => goTo(index + delta), [goTo, index]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    }
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    dragX.current = e.clientX;
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = dragX.current;
    dragX.current = null;
    if (start === null) return;
    const dx = e.clientX - start;
    if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
  };

  // Without GSAP (reduced motion, or before the scrub loads) React shows the active card in its resting pose.
  const cardStyle = (i: number): React.CSSProperties | undefined => {
    if (mode === "scrub") return undefined;
    return { transform: `rotate(${REST_ROT}deg)`, opacity: i === index ? 1 : 0 };
  };

  if (!look) return null;

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-[106svh] items-center overflow-x-clip bg-paper lg:min-h-[100svh]"
      aria-labelledby="lookbook-title"
    >
      {/* White backdrop that wipes in with a diagonal slash cut (deep green in dark mode) */}
      <div
        ref={bgRef}
        aria-hidden
        className="lookbook-bg pointer-events-none absolute inset-0 [clip-path:polygon(0%_0%,100%_0%,112%_100%,-12%_100%)]"
      />
      {/* Giant outlined type drifting behind everything */}
      <div
        ref={outlineRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-[8%] z-[1] select-none whitespace-nowrap font-display text-[clamp(4.6rem,21vw,19rem)] leading-none tracking-tight outline-type"
      >
        LOOKBOOK
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-center gap-8 pb-2 pt-4 sm:pb-6 sm:pt-14 lg:min-h-[84svh] lg:grid-cols-[1.02fr_0.98fr] lg:gap-6 lg:pb-0 lg:pt-0">
          {/* Description */}
          <div className="relative order-1 z-20">
            <h2 id="lookbook-title" className="font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-6xl">
              The lookbook
            </h2>
            <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink/75">
              Real athletes in the kit. No prices here, just the gear in motion: scroll, swipe or use the arrows to move
              through the looks.
            </p>

            {/* All looks sit in one grid cell so the block is as tall as the longest copy and never resizes mid-scroll. */}
            <div ref={infoSwapRef} className="mt-6 grid">
              {looks.map((l, i) => (
                <div
                  key={l.slug}
                  aria-hidden={i !== index || undefined}
                  className={`col-start-1 row-start-1 ${i === index ? "visible" : "invisible"}`}
                >
                  <p className="lb-cat font-mono text-sm font-medium text-green-700">
                    {CATEGORY_LABELS[l.product.category]} · {l.look} · {l.product.rating.toFixed(1)} ★ from{" "}
                    {l.product.reviews} reviews
                  </p>
                  <h3 className="lb-name mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl xl:text-6xl">
                    {l.product.name}
                  </h3>
                  <p className="lb-blurb mt-3 max-w-md text-[15px] leading-relaxed text-ink/75">{l.product.blurb}</p>
                </div>
              ))}
            </div>

            <div ref={controlsRef} className="mt-6 flex items-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                disabled={index === 0}
                aria-label="Previous look"
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-ink transition-colors hover:border-green-700 hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink/20 disabled:hover:text-ink"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                disabled={index === total - 1}
                aria-label="Next look"
                className="grid h-11 w-11 place-items-center rounded-full border border-ink/20 text-ink transition-colors hover:border-green-700 hover:text-green-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-ink/20 disabled:hover:text-ink"
              >
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>
              <span className="ml-1 font-mono text-sm text-ink/70" aria-live="polite">
                {index + 1} of {total}
              </span>
            </div>

            <div ref={ctaRef} className="mt-6">
              <Link
                href={`/product/${look.slug}`}
                className="inline-flex min-h-[52px] items-center rounded-full bg-green-950 px-7 text-sm font-semibold text-paper transition-colors hover:bg-green-800"
              >
                View product
              </Link>
            </div>
          </div>

          {/* Diagonal carousel */}
          <div ref={tiltRef} className="relative order-2 z-10 lg:pl-6">
            <div className="relative mx-auto h-[340px] w-full max-w-[520px] overflow-hidden sm:h-[380px] lg:h-[min(600px,66vh)] lg:max-w-[560px] lg:overflow-visible">
              <span
                ref={stripeRef}
                aria-hidden
                className="pointer-events-none absolute left-[-18%] top-1/2 -mt-10 z-0 hidden h-20 w-[112%] origin-left -rotate-6 bg-lime/85 sm:block"
              />
              <div
                ref={shadowRef}
                aria-hidden
                className="pointer-events-none absolute bottom-[3%] left-[22%] h-[9%] w-[56%] rounded-[50%] bg-green-950/30 blur-[28px]"
              />
              <div
                ref={driftRef}
                role="group"
                aria-roledescription="carousel"
                aria-label="Lookbook looks"
                tabIndex={0}
                onKeyDown={onKeyDown}
                onPointerDown={onPointerDown}
                onPointerUp={onPointerUp}
                onPointerCancel={() => {
                  dragX.current = null;
                }}
                className="relative z-10 h-full w-full touch-pan-y select-none outline-offset-8"
              >
                {looks.map((l, i) => (
                  <div key={l.slug} aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
                    <div
                      ref={(el) => {
                        cardRefs.current[i] = el;
                      }}
                      style={cardStyle(i)}
                      className="relative aspect-[4/5] h-[80%] overflow-hidden rounded-2xl border-[5px] border-white bg-green-900 shadow-[0_34px_64px_-30px_rgba(4,18,11,0.5)] ring-1 ring-ink/10 will-change-transform sm:h-[84%] lg:h-[88%]"
                    >
                      <Image
                        src={l.model}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 380px, 62vw"
                        className="object-cover"
                        draggable={false}
                      />
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-green-950/95 via-green-950/50 to-transparent"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-lime px-2.5 py-1 font-mono text-xs font-bold text-green-950">
                        {CATEGORY_LABELS[l.product.category]}
                      </span>
                      <div className="absolute inset-x-4 bottom-4">
                        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-lime">{l.look}</p>
                        <p className="mt-1 font-display text-2xl leading-none tracking-wide text-paper">
                          {l.product.name}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {mode === "scrub" && (
              <p className="mt-2 hidden text-center font-mono text-xs text-ink/65 lg:block">
                Keep scrolling to slide, or use the arrows
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
