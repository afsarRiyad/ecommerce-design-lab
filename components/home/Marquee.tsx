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
      let decay: gsap.core.Tween | null = null;
      const tl = gsap.to(track, { xPercent: -50, duration: 32, ease: "none", repeat: -1 });
      const st = ScrollTrigger.create({
        onUpdate: (self) => {
          const v = self.getVelocity();
          if (Math.abs(v) < 50) return;
          dir = v > 0 ? 1 : -1;
          const boost = gsap.utils.clamp(1.3, 5, Math.abs(v) / 260);
          tl.timeScale(dir * boost);
          decay?.kill();
          decay = gsap.to(tl, { timeScale: dir, duration: 1.1, ease: "power2.out" });
        },
      });
      const vis = ScrollTrigger.create({
        trigger: track.parentElement,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => (self.isActive ? tl.play() : tl.pause()),
      });
      if (!vis.isActive) tl.pause();
      return () => {
        decay?.kill();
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
