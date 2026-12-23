"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { flushSync } from "react-dom";
import { useTheme, type Theme } from "@/lib/theme";

type VTDocument = Document & {
  startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
};

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const DURATION = 620;

function cornerRadius(x: number, y: number) {
  return Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
}

/** Theme switch. "icon" sits in the desktop nav; "row" is a labelled switch for the mobile menu. */
export default function ThemeToggle({ variant = "icon" }: { variant?: "icon" | "row" }) {
  const theme = useTheme((s) => s.theme);
  const setTheme = useTheme((s) => s.setTheme);
  const sync = useTheme((s) => s.sync);
  const dark = theme === "dark";

  useEffect(() => {
    sync();
  }, [sync]);

  // Circle wipe from the button, same idea as the mobile menu opening.
  const switchTheme = (el: HTMLElement | null) => {
    const next: Theme = dark ? "light" : "dark";
    const rect = el?.getBoundingClientRect();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
    const y = rect ? rect.top + rect.height / 2 : 48;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next);
      return;
    }
    const radius = cornerRadius(x, y);
    const doc = document as VTDocument;

    // Browsers with View Transitions: the new theme wipes in over the old page.
    if (typeof doc.startViewTransition === "function") {
      try {
        const vt = doc.startViewTransition(() => {
          flushSync(() => setTheme(next));
        });
        vt.ready
          .then(() => {
            document.documentElement.animate(
              { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
              { duration: DURATION, easing: EASE, pseudoElement: "::view-transition-new(root)" } as KeyframeAnimationOptions
            );
          })
          .catch(() => {});
        return;
      } catch {
        /* fall through to the overlay wipe */
      }
    }

    // Fallback: a solid circle of the next theme's page colour expands, then the theme swaps.
    const overlay = document.createElement("div");
    overlay.setAttribute("aria-hidden", "true");
    overlay.style.cssText = `position:fixed;inset:0;z-index:200;pointer-events:none;background:${
      next === "dark" ? "#071a11" : "#f4f5ef"
    };clip-path:circle(0px at ${x}px ${y}px)`;
    document.body.appendChild(overlay);
    const anim = overlay.animate(
      [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${radius}px at ${x}px ${y}px)` }],
      { duration: DURATION, easing: EASE }
    );
    anim.onfinish = () => {
      setTheme(next);
      requestAnimationFrame(() => overlay.remove());
    };
    anim.oncancel = () => overlay.remove();
  };

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={(e) => switchTheme(e.currentTarget)}
        aria-pressed={dark}
        className="flex min-h-[52px] w-full items-center justify-between rounded-full border border-paper/20 bg-paper/10 px-5 text-sm font-semibold text-paper transition-colors hover:border-lime hover:text-lime"
      >
        <span>{dark ? "Dark mode" : "Light mode"}</span>
        <span
          aria-hidden
          className={`flex h-7 w-12 shrink-0 items-center rounded-full px-1 transition-colors duration-300 ${
            dark ? "bg-lime" : "bg-paper/25"
          }`}
        >
          <span
            className={`grid h-5 w-5 place-items-center rounded-full bg-green-950 text-lime transition-transform duration-300 ${
              dark ? "translate-x-5" : "translate-x-0"
            }`}
          >
            {dark ? <Moon className="h-3 w-3" aria-hidden /> : <Sun className="h-3 w-3" aria-hidden />}
          </span>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => switchTheme(e.currentTarget)}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={dark}
      className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-green-950/15 text-ink transition-colors hover:border-green-700 hover:text-green-700"
    >
      {dark ? <Sun className="h-[18px] w-[18px]" aria-hidden /> : <Moon className="h-[18px] w-[18px]" aria-hidden />}
    </button>
  );
}
