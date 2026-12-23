"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";

interface RevealProps {
  children: ReactNode;
  id?: string;
  className?: string;
  as?: ElementType;
  y?: number;
  delay?: number;
  clip?: boolean;
  stagger?: boolean;
  start?: string;
}

/**
 * Scroll reveal that is visible by default.
 * GSAP runs only with motion allowed, only after the trigger fires (immediateRender: false),
 * and fires once. If the trigger never fires (or JS is off) the content stays visible.
 */
export default function Reveal({
  children,
  id,
  className,
  as: Tag = "div",
  y = 44,
  delay = 0,
  clip = false,
  stagger = false,
  start = "top 88%",
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const targets = stagger
        ? Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]"))
        : [el];
      if (targets.length === 0) return;
      const vars: gsap.TweenVars = {
        y,
        autoAlpha: 0,
        duration: 0.85,
        delay,
        ease: "power3.out",
        stagger: stagger ? 0.07 : 0,
        immediateRender: false,
        scrollTrigger: { trigger: el, start, once: true },
      };
      // Only pass clipPath/clearProps when clipping, so GSAP never sees undefined values.
      if (clip) {
        vars.clipPath = "inset(0% 0% 100% 0%)";
        vars.clearProps = "clipPath";
      }
      gsap.from(targets, vars);
    });
    return () => mm.revert();
  }, [y, delay, clip, stagger, start]);

  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
