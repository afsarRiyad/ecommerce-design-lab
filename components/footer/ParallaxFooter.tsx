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
  { icon: "instagram", label: "APEXFIT on Instagram", href: "https://instagram.com" },
  { icon: "tiktok", label: "APEXFIT on TikTok", href: "https://tiktok.com" },
  { icon: "youtube", label: "APEXFIT on YouTube", href: "https://youtube.com" },
  { icon: "x", label: "APEXFIT on X", href: "https://x.com" },
] as const;

function SocialIcon({ icon }: { icon: (typeof SOCIALS)[number]["icon"] }) {
  const cls = "h-[18px] w-[18px]";
  if (icon === "instagram") {
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.4" cy="6.6" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (icon === "tiktok") {
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden>
        <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 1 1-1.84-2.48V9.77a5.76 5.76 0 1 0 4.93 5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3a4.25 4.25 0 0 1-3.24-1.48Z" />
      </svg>
    );
  }
  if (icon === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden>
        <path d="M23 7.5a3 3 0 0 0-2.1-2.1C19 4.9 12 4.9 12 4.9s-7 0-8.9.5A3 3 0 0 0 1 7.5 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.5a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 23.5 12 31 31 0 0 0 23 7.5ZM9.75 15.02V8.98L15.5 12l-5.75 3.02Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={cls} fill="currentColor" aria-hidden>
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-6.4L6.4 22H3.3l7.3-8.3L.8 2h6.4l4.4 5.9L18.9 2Zm-1.1 18h1.7L7 3.9H5.2L17.8 20Z" />
    </svg>
  );
}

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
          scrub: 0.3,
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
        className="pointer-events-none absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(200,242,58,0.2),rgba(200,242,58,0))] will-change-transform"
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
        <div ref={innerRef} className="flex flex-1 flex-col gap-7 will-change-transform sm:gap-8 lg:flex-row lg:justify-between lg:gap-12">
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
                <li key={s.icon}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="grid h-9 w-9 place-items-center rounded-full border border-paper/20 text-paper/80 transition hover:border-lime hover:text-lime"
                  >
                    <SocialIcon icon={s.icon} />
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
            className="inline-block select-none whitespace-nowrap font-display text-[clamp(60px,10vw,152px)] leading-[0.82] outline-type-lime will-change-transform"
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
