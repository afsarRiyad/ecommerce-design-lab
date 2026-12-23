"use client";

import { useEffect, useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/gsap";

interface StatCounterProps {
  value: number;
  decimals?: number;
  suffix?: string;
  label: string;
}

/** Shows the final number by default (SSR + reduced motion), counts up once when scrolled into view. */
export default function StatCounter({ value, decimals = 0, suffix = "", label }: StatCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const obj = { v: 0 };
      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.to(obj, {
            v: value,
            duration: 1.5,
            ease: "power2.out",
            onUpdate: () => {
              el.textContent = `${obj.v.toFixed(decimals)}${suffix}`;
            },
            onComplete: () => {
              el.textContent = `${value.toFixed(decimals)}${suffix}`;
            },
          });
        },
      });
      return () => st.kill();
    });
    return () => {
      mm.revert();
      el.textContent = `${value.toFixed(decimals)}${suffix}`;
    };
  }, [value, decimals, suffix]);

  return (
    <div>
      <p className="font-display text-5xl leading-none tracking-tight text-ink sm:text-6xl">
        <span ref={ref}>
          {value.toFixed(decimals)}
          {suffix}
        </span>
      </p>
      <p className="mt-2 text-sm text-ink/75">{label}</p>
    </div>
  );
}
