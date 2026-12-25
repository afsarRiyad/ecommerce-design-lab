"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";
import { products } from "@/data/products";
import { pctOff } from "@/lib/format";

const MAX_OFF = products.reduce((max, p) => Math.max(max, pctOff(p.price, p.wasPrice) ?? 0), 0);

const ITEMS = [
  MAX_OFF > 0 ? `Hot deal — up to ${MAX_OFF}% off` : "Hot deal this week",
  "Free shipping over $75",
  "New drop — Volt Racer 01",
  "48-hour dispatch",
];

export default function Marquee() {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      let dir = 1;
      let boost = 1;
      let boostedAt = 0;
      const tl = gsap.to(track, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
      // Scroll velocity only nudges a target speed; a single ticker eases timeScale toward it.
      // (Creating/killing a tween on every scroll event was the old approach and it janked on phones.)
      const tick = () => {
        const goal = dir * (performance.now() - boostedAt > 140 ? 1 : boost);
        const cur = tl.timeScale();
        const next = cur + (goal - cur) * 0.09;
        tl.timeScale(Math.abs(goal - next) < 0.01 ? goal : next);
      };
      const st = ScrollTrigger.create({
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (Math.abs(v) < 50) return;
          dir = v > 0 ? 1 : -1;
          boost = gsap.utils.clamp(1.3, 5, Math.abs(v) / 260);
          boostedAt = performance.now();
        },
      });
      const vis = ScrollTrigger.create({
        trigger: track.parentElement,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          if (self.isActive) {
            gsap.ticker.add(tick);
            tl.play();
          } else {
            gsap.ticker.remove(tick);
            tl.pause();
          }
        },
      });
      if (vis.isActive) gsap.ticker.add(tick);
      else tl.pause();
      return () => {
        gsap.ticker.remove(tick);
        tl.kill();
        st.kill();
        vis.kill();
      };
    });
    return () => mm.revert();
  }, []);

  const group = (
    <div className="flex shrink-0 items-center">
      {ITEMS.map((text, i) => (
        <span key={text} className="flex items-center">
          <span
            className={`px-3 font-display text-[clamp(1rem,2.3vw,1.4rem)] uppercase leading-none tracking-[0.08em] sm:px-5 ${
              i === 0 ? "text-lime" : "text-paper"
            }`}
          >
            {text}
          </span>
          <span aria-hidden className="flex h-2.5 w-2.5 shrink-0 items-center justify-center sm:h-3 sm:w-3">
            <svg viewBox="0 0 12 12" className="h-full w-full text-lime" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M1.5 1.5l9 9M10.5 1.5l-9 9" />
            </svg>
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <section aria-label="Store announcements" className="relative overflow-hidden border-y border-lime/25 bg-green-950">
      <div className="relative py-2 sm:py-2.5">
        <div ref={trackRef} className="flex w-max will-change-transform" aria-hidden>
          {group}
          {group}
        </div>
      </div>
    </section>
  );
}
