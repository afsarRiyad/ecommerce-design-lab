"use client";

import { gsap, prefersReducedMotion } from "@/lib/gsap";

/** Flies a small product thumb from the screen center to the bag button in the nav pill. */
export function flyToCart(imageSrc: string) {
  if (typeof window === "undefined" || prefersReducedMotion()) return;
  const triggers = Array.from(document.querySelectorAll<HTMLElement>("[data-cart-trigger]"));
  const target = triggers.find((el) => el.offsetParent !== null) ?? triggers[0];
  if (!target || !imageSrc) return;
  const rect = target.getBoundingClientRect();
  const size = 64;
  const startX = window.innerWidth / 2 - size / 2;
  const startY = window.innerHeight / 2 - size / 2;
  const endX = rect.left + rect.width / 2 - size / 2;
  const endY = rect.top + rect.height / 2 - size / 2;
  const midX = (startX + endX) / 2 + 30;
  const midY = Math.min(startY, endY) - 70;

  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.style.position = "fixed";
  el.style.left = "0";
  el.style.top = "0";
  el.style.width = `${size}px`;
  el.style.height = `${size}px`;
  el.style.borderRadius = "9999px";
  el.style.backgroundImage = `url("${imageSrc}")`;
  el.style.backgroundSize = "cover";
  el.style.backgroundPosition = "center";
  el.style.border = "2px solid #C8F23A";
  el.style.boxShadow = "0 12px 30px -8px rgba(4,18,11,0.5)";
  el.style.zIndex = "99";
  el.style.pointerEvents = "none";
  document.body.appendChild(el);

  gsap.set(el, { x: startX, y: startY, scale: 1.05, opacity: 1 });
  gsap.to(el, {
    keyframes: [
      { x: midX, y: midY, scale: 0.8, duration: 0.3, ease: "power1.out" },
      { x: endX, y: endY, scale: 0.2, opacity: 0.55, duration: 0.32, ease: "power2.in" },
    ],
    onComplete: () => el.remove(),
  });
}
