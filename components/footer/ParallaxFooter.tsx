"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap, MOTION_OK } from "@/lib/gsap";
import { useUI } from "@/lib/store";

type FooterLink = { label: string; href?: string; action?: "ai" };

const COLUMNS: Array<{ title: string; links: FooterLink[] }> = [
  {
    title: "Shop",
    links: [
      { label: "Shop all", href: "/shop" },
      { label: "Men", href: "/shop?category=men" },
      { label: "Women", href: "/shop?category=women" },
      { label: "Gear", href: "/shop?category=gear" },
      { label: "Sale", href: "/shop?price=under-50" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Your cart", href: "/cart" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Checkout", href: "/checkout" },
      { label: "Ask the AI", action: "ai" },
      { label: "About us", href: "/about" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About APEXFIT", href: "/about" },
      { label: "Featured gear", href: "/shop?category=gear" },
      { label: "Categories", href: "/shop" },
      { label: "AI assistant", action: "ai" },
    ],
  },
];

const SOCIALS = [
  { short: "IG", label: "APEXFIT on Instagram", href: "https://instagram.com" },
  { short: "TT", label: "APEXFIT on TikTok", href: "https://tiktok.com" },
  { short: "YT", label: "APEXFIT on YouTube", href: "https://youtube.com" },
  { short: "X", label: "APEXFIT on X", href: "https://x.com" },
];

export default function ParallaxFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const wordRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const grainRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "ok">("idle");

  useEffect(() => {
    const footer = footerRef.current;
    const sentinel = document.querySelector("[data-footer-sentinel]");
    if (!footer || !sentinel) return;
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: sentinel,
          start: "top bottom",
          end: () => `top bottom-=${footer.offsetHeight}`,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });
      if (wordRef.current) tl.fromTo(wordRef.current, { yPercent: 42 }, { yPercent: 0 }, 0);
      if (innerRef.current) tl.fromTo(innerRef.current, { opacity: 0.6, y: 20 }, { opacity: 1, y: 0 }, 0);
      if (glowRef.current) tl.fromTo(glowRef.current, { yPercent: 28 }, { yPercent: 0 }, 0);
      if (grainRef.current) tl.fromTo(grainRef.current, { yPercent: 8 }, { yPercent: 0 }, 0);
    });
    return () => mm.revert();
  }, []);

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
    setStatus(ok ? "ok" : "error");
    if (ok) setEmail("");
  };

  const linkCls =
    "flex min-h-[36px] items-center text-[15px] text-paper/80 transition hover:text-paper hover:underline hover:underline-offset-4";

  return (
    <footer
      ref={footerRef}
      className="on-dark sticky bottom-0 z-0 flex min-h-[max(360px,42svh)] w-full flex-col overflow-hidden bg-green-950 text-paper lg:min-h-[max(380px,40svh)]"
    >
      <div
        ref={glowRef}
        aria-hidden
        className="pointer-events-none absolute -right-24 -top-24 h-[380px] w-[380px] rounded-full bg-lime/20 blur-[120px]"
      />
      <div
        ref={grainRef}
        aria-hidden
        className="pointer-events-none absolute -inset-y-10 inset-x-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.9'/%3E%3C/svg%3E\")",
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_0%,rgba(11,51,34,0.85)_0%,rgba(4,18,11,0)_60%)]"
      />

      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-4 pt-8 sm:px-8 sm:pt-12 lg:pb-5 lg:pt-10">
        <div ref={innerRef} className="flex flex-1 flex-col gap-7 sm:gap-8 lg:flex-row lg:justify-between lg:gap-12">
          <div className="max-w-sm">
            <p className="font-display text-lg leading-none tracking-[0.32em]">
              APEXFIT<span className="text-lime">.</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-paper/85">
              Training tips, early drops, and member-only prices. One email a week, zero spam.
            </p>
            <form onSubmit={join} className="mt-4" noValidate>
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status !== "idle") setStatus("idle");
                  }}
                  aria-invalid={status === "error"}
                  aria-describedby="footer-email-status"
                  className="h-12 min-w-0 flex-1 rounded-full border border-paper/25 bg-green-950/60 px-5 text-sm text-paper placeholder:text-paper/60"
                />
                <button
                  type="submit"
                  className="h-12 shrink-0 rounded-full bg-lime px-6 text-sm font-semibold text-green-950 transition-colors hover:bg-paper"
                >
                  Join
                </button>
              </div>
              <p
                id="footer-email-status"
                role="status"
                aria-live="polite"
                className={`mt-1.5 text-sm leading-5 ${status === "error" ? "text-red-300" : "text-lime"}`}
              >
                {status === "ok" && "You are on the list. The next drop lands Friday."}
                {status === "error" && "Enter a valid email address, like you@email.com."}
              </p>
            </form>
            <ul className="mt-4 flex items-center gap-2">
              {SOCIALS.map((s) => (
                <li key={s.short}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="grid h-9 w-9 place-items-center rounded-full border border-paper/20 font-mono text-[11px] text-paper/80 transition hover:border-lime hover:text-lime"
                  >
                    {s.short}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-3 gap-x-4 gap-y-6 sm:gap-x-8 lg:w-full lg:max-w-2xl">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-lime/80">{col.title}</p>
                <ul className="mt-1.5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      {l.href ? (
                        <Link href={l.href} className={linkCls}>
                          {l.label}
                        </Link>
                      ) : (
                        <button type="button" onClick={() => useUI.getState().openAI()} className={linkCls}>
                          {l.label}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-6 overflow-hidden text-center sm:mt-8">
          <span
            ref={wordRef}
            aria-hidden
            className="inline-block select-none whitespace-nowrap font-display text-[clamp(60px,10vw,152px)] leading-[0.82] outline-type-lime"
          >
            APEXFIT
          </span>
        </div>

        <div className="mt-1 flex flex-col gap-1.5 border-t border-paper/15 pt-3 text-xs text-paper/70 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:text-[13px]">
          <p className="pr-16 sm:pr-6">© 2026 APEXFIT — demo storefront, dummy data.</p>
          <p className="pr-16 font-mono uppercase tracking-[0.18em] text-paper/80">Gear up · Go hard</p>
        </div>
      </div>
    </footer>
  );
}
