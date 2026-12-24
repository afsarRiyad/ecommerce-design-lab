"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

const ITEMS = [
  "Free shipping over $75",
  "30-day free returns",
  "2-year gear warranty",
  "48-hour dispatch",
  "Real gear. Real prices.",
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
            className={`px-5 font-display text-[clamp(1.7rem,4.4vw,3.4rem)] uppercase leading-none tracking-wide sm:px-7 ${
              i % 2 === 1 ? "outline-type-dark" : "text-paper"
            }`}
          >
            {text}
          </span>
          <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-lime" />
        </span>
      ))}
    </div>
  );

  return (
    <section aria-label="Store perks" className="overflow-hidden border-y border-lime/20 bg-green-900 py-4 sm:py-5">
      <div ref={trackRef} className="flex w-max will-change-transform" aria-hidden>
        {group}
        {group}
      </div>
    </section>
  );
}
