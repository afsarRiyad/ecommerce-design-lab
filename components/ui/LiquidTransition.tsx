"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useUI } from "@/lib/store";

function titleFor(path: string): string {
  if (path === "/") return "Home";
  if (path === "/shop") return "Shop";
  if (path === "/cart") return "Cart";
  if (path === "/checkout") return "Checkout";
  if (path === "/about") return "About";
  if (path.startsWith("/product/")) {
    const slug = path.slice("/product/".length);
    return slug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  }
  return "APEXFIT";
}

/* Theme colours only (tailwind.config.ts): green ramp, lime, mint, paper. */
const DARK = "#072217"; // green-900
const MINT = "#D9F6E6";
const LIME = "#C8F23A";
const PAPER = "#F4F5EF";
const GREEN_800 = "#0B3322";
const GREEN_950 = "#04120B";

/**
 * One continuous spiral "snake" path: it starts at the centre, curls outward 2.45 turns, and ends with a straight
 * diagonal tail that runs out past the bottom-right corner. The stroke is thick enough (see wEnd in start) that,
 * when fully drawn, the coils overlap and cover the whole screen. The same path is used for the exit: the tail cap
 * advances from the centre along the coils and out through the bottom-right corner, draining the liquid as one stream.
 */
function spiralPath(w: number, h: number): string {
  const cx = w / 2;
  const cy = h / 2;
  const diag = Math.hypot(w, h);
  const a1 = Math.atan2(h, w); // direction from the centre to the bottom-right corner
  const turns = 2.45;
  const a0 = a1 - turns * Math.PI * 2;
  const R = diag * 0.6;
  const r0 = Math.max(w, h) * 0.02;
  const N = 150;
  const pts: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const th = a0 + t * turns * Math.PI * 2;
    // Integer harmonics only: each loop keeps a similar wobble, so the coils stay evenly spaced.
    const wob = 1 + 0.07 * Math.sin(3 * th + 0.6) + 0.035 * Math.sin(5 * th + 2.0);
    const r = (r0 + (R - r0) * Math.pow(t, 1.08)) * wob;
    pts.push([cx + Math.cos(th) * r, cy + Math.sin(th) * r]);
  }
  // Straight diagonal tail past the bottom-right corner, so the last of the liquid slips out of the viewport.
  const ux = Math.cos(a1);
  const uy = Math.sin(a1);
  const [ex, ey] = pts[N];
  const steps = 16;
  for (let i = 1; i <= steps; i++) {
    const extra = diag * 0.5 * (i / steps);
    pts.push([ex + ux * extra, ey + uy * extra]);
  }
  // Catmull-Rom through the samples → smooth cubic beziers.
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(
      p2[1] - (p3[1] - p1[1]) / 6
    )} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}

const TransitionCtx = createContext<{ start: (href: string) => void }>({ start: () => {} });

export function useLiquidNav() {
  return useContext(TransitionCtx);
}

interface Pending {
  target: string;
  pushed: boolean;
  revealed: boolean;
  timers: number[];
  out: gsap.core.Timeline | null;
}

interface Driver {
  set: { p: number; q: number; out: boolean };
  apply: () => void;
}

export default function LiquidTransition({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlayRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gradDarkRef = useRef<SVGLinearGradientElement>(null);
  const gradMintRef = useRef<SVGLinearGradientElement>(null);
  const shadowRef = useRef<SVGPathElement>(null);
  const rimRef = useRef<SVGPathElement>(null);
  const bodyRef = useRef<SVGPathElement>(null);
  const glossRef = useRef<SVGPathElement>(null);
  const headRef = useRef<SVGCircleElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const driveRef = useRef<Driver | null>(null);
  const pending = useRef<Pending | null>(null);
  const [label, setLabel] = useState("Home");
  const [mint, setMint] = useState(false);

  const finish = useCallback(() => {
    const overlay = overlayRef.current;
    const p = pending.current;
    if (p) {
      p.timers.forEach((t) => window.clearTimeout(t));
      p.timers = [];
    }
    pending.current = null;
    driveRef.current = null;
    if (!overlay) return;
    gsap.set(overlay, { display: "none", pointerEvents: "none", opacity: 1, backgroundColor: "transparent" });
    tlRef.current = null;
  }, []);

  // The liquid has covered the screen and the new page is rendered: swirl it away out of the bottom-right corner.
  const playOut = useCallback(() => {
    const p = pending.current;
    const overlay = overlayRef.current;
    const svg = svgRef.current;
    const title = titleRef.current;
    if (!p || p.revealed || !overlay || !svg) return;
    p.revealed = true;
    p.timers.forEach((t) => window.clearTimeout(t));
    p.timers = [];
    p.out?.kill();
    tlRef.current?.kill();
    tlRef.current = null;

    const driver = driveRef.current;
    if (!driver) {
      // Reduced motion (or the intro never ran): a short fade is enough.
      p.timers.push(window.setTimeout(finish, 340));
      p.out = gsap.timeline({ onComplete: finish }).to(overlay, { opacity: 0, duration: 0.16, ease: "power1.out" });
      return;
    }

    // The snake is fully drawn (its head is already past the bottom-right corner). Now the tail lets go from the
    // centre and follows the same coiled path out: the liquid drains as one stream, thinning as it leaves.
    driver.set.out = true;
    driver.set.q = 0;
    driver.set.p = 1;
    driver.apply();

    const tl = gsap.timeline({ onComplete: finish });
    if (title) tl.to(title, { y: -28, opacity: 0, duration: 0.14, ease: "power2.in" }, 0);
    tl.to(driver.set, { q: 1, duration: 0.95, ease: "power2.inOut", onUpdate: driver.apply }, 0);
    p.out = tl;
    // Never leave the screen covered if the out animation stalls (hidden tab, low power).
    p.timers.push(
      window.setTimeout(() => {
        if (pending.current === p) finish();
      }, 1400)
    );
  }, [finish]);

  const start = useCallback(
    (href: string) => {
      const path = href.split("?")[0].split("#")[0] || "/";
      const ui = useUI.getState();
      ui.closeCart();
      ui.closeAI();
      ui.closeConfirm();
      ui.closeQuickView();
      ui.setMenu(false);
      ui.setSearch(false);

      const prev = pending.current;
      if (prev) {
        prev.timers.forEach((t) => window.clearTimeout(t));
        prev.out?.kill();
      }
      tlRef.current?.kill();
      tlRef.current = null;
      driveRef.current = null;

      setLabel(titleFor(path));
      const isMint = path === "/cart";
      setMint(isMint);
      const reduced = prefersReducedMotion();
      const p: Pending = { target: path, pushed: false, revealed: false, timers: [], out: null };
      pending.current = p;

      const go = () => {
        if (pending.current !== p || p.pushed) return;
        p.pushed = true;
        router.push(href);
        // Drain even if the new pathname never arrives.
        p.timers.push(
          window.setTimeout(() => {
            if (pending.current === p) playOut();
          }, 1500)
        );
      };
      // Safety: push even if the intro animation cannot run (paused rAF).
      p.timers.push(window.setTimeout(go, reduced ? 280 : 1400));

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (pending.current !== p) return;
          const overlay = overlayRef.current;
          const svg = svgRef.current;
          const gradDark = gradDarkRef.current;
          const gradMint = gradMintRef.current;
          const shadow = shadowRef.current;
          const rim = rimRef.current;
          const body = bodyRef.current;
          const gloss = glossRef.current;
          const head = headRef.current;
          const title = titleRef.current;
          if (!overlay || !svg || !gradDark || !gradMint || !shadow || !rim || !body || !gloss || !head || !title) return;

          if (reduced) {
            gsap.set(svg, { display: "none" });
            gsap.set(overlay, {
              display: "block",
              pointerEvents: "auto",
              opacity: 0,
              backgroundColor: isMint ? MINT : DARK,
            });
            gsap.set(title, { opacity: 1, y: 0 });
            tlRef.current = gsap.timeline({ onComplete: go }).to(overlay, {
              opacity: 1,
              duration: 0.16,
              ease: "power1.out",
            });
            return;
          }

          // Build the spiral for the current viewport size.
          const w = window.innerWidth;
          const h = window.innerHeight;
          const diag = Math.hypot(w, h);
          const wStart = diag * 0.12; // thickness when the snake emerges
          const wEnd = diag * 0.33; // thickness when it has covered the screen (coils overlap)
          svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
          for (const g of [gradDark, gradMint]) {
            g.setAttribute("x2", String(w));
            g.setAttribute("y2", String(h));
          }
          shadow.setAttribute("stroke", isMint ? GREEN_800 : GREEN_950);
          rim.setAttribute("stroke", isMint ? GREEN_800 : LIME);
          body.setAttribute("stroke", isMint ? "url(#liqBodyMint)" : "url(#liqBodyDark)");
          gloss.setAttribute("stroke", isMint ? PAPER : MINT);
          gloss.setAttribute("stroke-opacity", isMint ? "0.85" : "0.42");
          head.setAttribute("fill", isMint ? "url(#liqHeadMint)" : "url(#liqHeadDark)");

          const d = spiralPath(w, h);
          for (const path of [shadow, rim, body, gloss]) {
            path.setAttribute("d", d);
            path.style.strokeDasharray = "1 1";
            path.style.strokeDashoffset = "1";
          }
          const total = body.getTotalLength();

          const driver: Driver = {
            set: { p: 0, q: 0, out: false },
            apply: () => {
              const s = driver.set;
              // Enter: draw on from the head, swelling. Exit: the tail cap lifts along the same path, thinning out.
              const W = s.out ? wEnd * (1 - 0.32 * s.q) : wStart + (wEnd - wStart) * s.p;
              const off = s.out ? String(-s.q) : String(1 - s.p);
              const widths: [SVGPathElement, number][] = [
                [shadow, W + 14],
                [rim, W],
                [body, W * 0.82],
                [gloss, W * 0.16],
              ];
              for (const [el, sw] of widths) {
                el.style.strokeDashoffset = off;
                el.setAttribute("stroke-width", sw.toFixed(1));
              }
              if (s.out) {
                head.style.opacity = "0";
              } else {
                head.style.opacity = s.p > 0.002 ? "1" : "0";
                const pt = body.getPointAtLength(total * Math.min(1, Math.max(0.0005, s.p)));
                head.setAttribute("cx", pt.x.toFixed(1));
                head.setAttribute("cy", pt.y.toFixed(1));
                head.setAttribute("r", (W * 0.62).toFixed(1));
              }
            },
          };
          driveRef.current = driver;

          gsap.set(overlay, { display: "block", pointerEvents: "auto", opacity: 1, backgroundColor: "transparent" });
          gsap.set(svg, { display: "block", x: 0, y: 0, rotation: 0, scale: 1, opacity: 1, transformOrigin: "50% 50%" });
          driver.apply();
          gsap.set(title, { opacity: 0, y: 26 });

          // The snake spirals out from the centre, swelling as it wraps the whole viewport, until it covers it.
          const dur = 1.05;
          tlRef.current = gsap
            .timeline({ onComplete: go })
            .to(driver.set, { p: 1, duration: dur, ease: "power2.inOut", onUpdate: driver.apply }, 0)
            .fromTo(svg, { rotation: -22 }, { rotation: 0, duration: dur, ease: "power2.out" }, 0)
            .to(title, { y: 0, opacity: 1, duration: 0.26, ease: "power2.out" }, dur * 0.74);
        });
      });
    },
    [router, playOut]
  );

  // Arrival: pathname matches the target → let the liquid flow away and show the new page.
  useEffect(() => {
    const p = pending.current;
    if (!p) return;
    if (pathname === p.target || p.revealed) playOut();
  }, [pathname, playOut]);

  // Intercept same-origin anchor clicks in the capture phase (before next/link).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const target = e.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download") || anchor.dataset.noTransition !== undefined) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page (hash/query): default behaviour
      e.preventDefault();
      e.stopPropagation();
      start(url.pathname + url.search);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [start]);

  // Hold the scroll still while the liquid covers the screen, so nothing shifts under the transition.
  useEffect(() => {
    const block = (e: Event) => {
      if (pending.current) e.preventDefault();
    };
    const keys = new Set(["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "]);
    const onKey = (e: KeyboardEvent) => {
      if (pending.current && keys.has(e.key)) e.preventDefault();
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", onKey, true);
    };
  }, []);

  useEffect(
    () => () => {
      tlRef.current?.kill();
      const p = pending.current;
      if (p) {
        p.timers.forEach((t) => window.clearTimeout(t));
        p.out?.kill();
      }
      pending.current = null;
    },
    []
  );

  return (
    <TransitionCtx.Provider value={{ start }}>
      {children}
      <div ref={overlayRef} aria-hidden="true" style={{ display: "none" }} className="fixed inset-0 z-[90] overflow-hidden">
        {/* The liquid snake: one soft shadow, a lime rim, a shaded body, a glossy spine and a bright head. */}
        <svg
          ref={svgRef}
          aria-hidden
          className="absolute inset-0 h-full w-full will-change-transform"
          style={{ display: "none" }}
        >
          <defs>
            <linearGradient ref={gradDarkRef} id="liqBodyDark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="900">
              <stop offset="0" stopColor="#1E7A4F" />
              <stop offset="0.2" stopColor="#124A32" />
              <stop offset="0.5" stopColor="#072217" />
              <stop offset="0.8" stopColor="#0B3322" />
              <stop offset="1" stopColor="#1E7A4F" />
            </linearGradient>
            <linearGradient ref={gradMintRef} id="liqBodyMint" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="1440" y2="900">
              <stop offset="0" stopColor="#F4F5EF" />
              <stop offset="0.45" stopColor="#D9F6E6" />
              <stop offset="1" stopColor="#D9F6E6" />
            </linearGradient>
            <radialGradient id="liqHeadDark">
              <stop offset="0" stopColor="#F4F5EF" stopOpacity="0.95" />
              <stop offset="0.32" stopColor="#D9F6E6" stopOpacity="0.75" />
              <stop offset="0.6" stopColor="#C8F23A" stopOpacity="0.45" />
              <stop offset="1" stopColor="#C8F23A" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="liqHeadMint">
              <stop offset="0" stopColor="#F4F5EF" stopOpacity="0.95" />
              <stop offset="0.45" stopColor="#F4F5EF" stopOpacity="0.55" />
              <stop offset="0.75" stopColor="#C8F23A" stopOpacity="0.3" />
              <stop offset="1" stopColor="#C8F23A" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform="translate(10 16)">
            <path
              ref={shadowRef}
              fill="none"
              stroke={GREEN_950}
              strokeOpacity="0.3"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              style={{ filter: "blur(10px)" }}
            />
          </g>
          <path
            ref={rimRef}
            fill="none"
            stroke={LIME}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
          />
          <path
            ref={bodyRef}
            fill="none"
            stroke="url(#liqBodyDark)"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
          />
          <path
            ref={glossRef}
            fill="none"
            stroke={MINT}
            strokeOpacity="0.42"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
          />
          <circle ref={headRef} cx="0" cy="0" r="0" fill="url(#liqHeadDark)" />
        </svg>
        <div
          ref={titleRef}
          className={`pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 text-center ${
            mint ? "text-ink" : "text-paper"
          }`}
        >
          <span className="font-display text-[clamp(3rem,14vw,10rem)] leading-[0.95] tracking-tight">{label}</span>
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}
