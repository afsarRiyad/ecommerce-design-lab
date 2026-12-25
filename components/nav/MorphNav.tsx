"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getProduct, products, type Product } from "@/data/products";
import { money } from "@/lib/format";
import { cartCount, useCart, useUI, useWishlist } from "@/lib/store";
import { useDismiss } from "@/lib/useBodyLock";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useReducedMotion } from "@/lib/useReducedMotion";

const LINKS = [
  { href: "/shop", label: "Shop all", note: `${products.length} products` },
  { href: "/shop?category=men", label: "Men", note: `${products.filter((p) => p.category === "men").length} styles` },
  { href: "/shop?category=women", label: "Women", note: `${products.filter((p) => p.category === "women").length} styles` },
  {
    href: "/shop?category=footwear",
    label: "Footwear",
    note: `${products.filter((p) => p.category === "footwear").length} styles`,
  },
  { href: "/shop?category=gear", label: "Gear", note: `${products.filter((p) => p.category === "gear").length} styles` },
  { href: "/wishlist", label: "Wishlist", note: "Saved gear" },
  { href: "/about", label: "About", note: "Our story" },
];

const FEATURED = getProduct("volt-racer-01");

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

function filterProducts(term: string): Product[] {
  const t = term.trim().toLowerCase();
  if (!t) return [];
  const tokens = t.split(/\s+/);
  return products
    .filter((p) => {
      const hay = `${p.name} ${p.category} ${p.tags.join(" ")}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    })
    .slice(0, 5);
}

function BagButton({
  count,
  bump,
  onClick,
  className,
}: {
  count: number;
  bump: number;
  onClick: () => void;
  className: string;
}) {
  return (
    <button
      type="button"
      data-cart-trigger
      onClick={onClick}
      aria-label={`Open bag, ${count} ${count === 1 ? "item" : "items"}`}
      className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-green-950 pl-3.5 pr-1.5 text-paper transition hover:bg-green-800 sm:pl-4 ${className}`}
    >
      <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
      <span className="hidden text-sm font-semibold sm:inline">Bag</span>
      <motion.span
        key={`${count}-${bump}`}
        initial={{ scale: 0.55 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 520, damping: 18 }}
        className="grid h-8 min-w-8 place-items-center rounded-full bg-lime px-2 font-mono text-sm font-bold leading-none text-green-950"
      >
        {count}
      </motion.span>
    </button>
  );
}

export default function MorphNav() {
  const router = useRouter();
  const pathname = usePathname();
  const count = useCart((s) => cartCount(s.items));
  const savedCount = useWishlist((s) => s.items.length);
  const bump = useUI((s) => s.bump);
  const openCart = useUI((s) => s.openCart);
  const openAI = useUI((s) => s.openAI);
  const island = useUI((s) => s.island);

  const { scrollY } = useScroll();
  const reduce = useReducedMotion();

  // One pill, two states: collapsed (logo, bag, menu) and expanded (search, big links, featured product, kit builder).
  const [expanded, setExpanded] = useState(false);
  const [q, setQ] = useState("");
  const [relaxed, setRelaxed] = useState(false);

  const expandedRef = useRef(expanded);
  expandedRef.current = expanded;
  const relaxedRef = useRef(relaxed);
  relaxedRef.current = relaxed;

  const panelRef = useRef<HTMLElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  const openPanel = () => {
    setQ("");
    setExpanded(true);
  };
  const closePanel = () => {
    setExpanded(false);
  };

  // Cached page metrics so the scroll handler never reads scrollHeight (that forced a layout per frame).
  const metrics = useRef({ maxScroll: 0, wide: true });
  const lastY = useRef(0);
  const dirAccum = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    dirAccum.current = 0;
    const measure = () => {
      // Touch devices never resize the pill on scroll; only mouse/trackpad devices from 768px up do.
      const wide = window.innerWidth >= 768 && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      metrics.current = {
        maxScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
        wide,
      };
      // Phones: the pill never resizes on scroll, so no layout work runs during touch scrolling.
      if (!wide && relaxedRef.current) {
        relaxedRef.current = false;
        setRelaxed(false);
      }
      // The panel content keeps the expanded panel's width while the pill animates open. Measured from
      // the container, so the scrollbar width is already excluded (100vw includes it on Windows).
      const nav = panelRef.current;
      const host = nav?.parentElement;
      if (nav && host) nav.style.setProperty("--nav-open-w", `${Math.max(0, Math.min(host.clientWidth, 1120) - 2)}px`);
    };
    measure();

    const viewport = { w: window.innerWidth, h: window.innerHeight };
    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      // Mobile browser bars hide/show while finger scrolling and fire height-only resizes. Ignore them
      // on touch devices: measuring here would force a layout and style write on every scroll frame.
      if (window.matchMedia("(pointer: coarse)").matches && w === viewport.w) {
        metrics.current.maxScroll = Math.max(0, metrics.current.maxScroll + (viewport.h - h));
        viewport.h = h;
        return;
      }
      viewport.w = w;
      viewport.h = h;
      measure();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(document.body);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      ro.disconnect();
    };
  }, [pathname]);

  useMotionValueEvent(scrollY, "change", (v) => {
    const delta = v - lastY.current;
    lastY.current = v;
    if (delta !== 0) {
      if (dirAccum.current === 0 || Math.sign(dirAccum.current) === Math.sign(delta)) dirAccum.current += delta;
      else dirAccum.current = delta;
    }

    const { maxScroll, wide } = metrics.current;
    const atBottom = maxScroll - v < 48;

    // Scrolling down or reaching the footer folds an open menu away. Scrolling never opens it.
    if ((dirAccum.current > 18 || atBottom) && expandedRef.current) closePanel();

    // Tablets and desktop: away from the top the collapsed pill widens slightly. Hysteresis stops
    // flicker near the threshold. Phones keep one fixed size while scrolling.
    if (!wide) return;
    if (!relaxedRef.current && v > 48) {
      relaxedRef.current = true;
      setRelaxed(true);
    } else if (relaxedRef.current && v < 12) {
      relaxedRef.current = false;
      setRelaxed(false);
    }
  });

  // Clicking outside or pressing Escape folds the panel back into the pill.
  useDismiss(panelRef, closePanel, expanded, [menuBtnRef]);

  useEffect(() => {
    setExpanded(false);
    setQ("");
    const on =
      window.innerWidth >= 768 &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      window.scrollY > 48;
    relaxedRef.current = on;
    setRelaxed(on);
  }, [pathname]);

  const [islandVisible, setIslandVisible] = useState(false);
  useEffect(() => {
    if (!island) return;
    setIslandVisible(true);
    const t = window.setTimeout(() => setIslandVisible(false), 2400);
    return () => window.clearTimeout(t);
  }, [island]);

  const results = useMemo(() => filterProducts(q), [q]);
  const searching = q.trim().length > 0;

  const goSearch = (term: string) => {
    const t = term.trim();
    if (!t) return;
    closePanel();
    setQ("");
    router.push(`/shop?q=${encodeURIComponent(t)}`);
  };

  const onBag = () => {
    closePanel();
    openCart();
  };
  const onAskAI = () => {
    closePanel();
    openAI();
  };
  const toggleMenu = () => (expanded ? closePanel() : openPanel());

  // Click morph: pill width + corner radius ease together while the body unfolds.
  const morph = reduce ? { duration: 0.01 } : { duration: 0.55, ease: EASE };
  const bodyMotion = reduce
    ? { duration: 0.01 }
    : { height: { duration: 0.5, ease: EASE }, opacity: { duration: 0.25, ease: "easeOut" as const } };

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-[max(0.75rem,env(safe-area-inset-top,0px))] sm:px-4 sm:pt-4">
      <div className="relative w-full max-w-[1140px]">
        <motion.nav
          ref={panelRef}
          aria-label="Main"
          initial={false}
          animate={{
            maxWidth: expanded ? 1120 : relaxed ? 352 : 304,
            borderRadius: expanded ? 28 : 999,
          }}
          transition={morph}
          className="pointer-events-auto relative z-20 mx-auto w-full border border-green-950/10 bg-paper text-ink shadow-[0_18px_50px_-18px_rgba(4,18,11,0.5)]"
        >
          {/* Top row: identical in both states, so the pill never jumps while it grows */}
          <div className="flex items-center gap-1.5 px-2 py-[7px]">
            <Link
              href="/"
              onClick={closePanel}
              aria-label="APEXFIT home"
              className="mr-auto inline-flex shrink-0 items-baseline whitespace-nowrap rounded-full px-1.5 py-2 font-display text-[21px] leading-none tracking-wide"
            >
              APEXFIT<span className="text-green-700">.</span>
            </Link>
            <BagButton count={count} bump={bump} onClick={onBag} className="h-11" />
            <button
              ref={menuBtnRef}
              data-nav-toggle=""
              type="button"
              onClick={toggleMenu}
              aria-expanded={expanded}
              aria-controls="nav-panel"
              aria-label={expanded ? "Close menu" : "Open menu"}
              className={`nav-toggle relative grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors ${
                expanded
                  ? "border-green-950/25 bg-green-950/[0.06] text-ink"
                  : "border-green-950/15 text-ink hover:border-green-700 hover:text-green-700"
              }`}
              data-nav-open={expanded ? "true" : "false"}
            >
              {expanded ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>

          {/* Panel body: grows from 0 to auto so the pill visibly unfolds */}
          <motion.div
            id="nav-panel"
            initial={false}
            animate={{ height: expanded ? "auto" : 0, opacity: expanded ? 1 : 0 }}
            transition={bodyMotion}
            aria-hidden={!expanded}
            inert={!expanded}
            className="overflow-hidden"
          >
            <div className="nav-panel-body max-h-[calc(100svh-5.5rem)] overflow-y-auto border-t border-green-950/10 px-4 pb-4 pt-4 sm:px-6 sm:pb-5">
              {/* Search + theme toggle share one control height and hairline style */}
              <div className="flex items-center gap-2">
                <form
                  role="search"
                  onSubmit={(e) => {
                    e.preventDefault();
                    goSearch(q);
                  }}
                  className="relative min-w-0 flex-1 md:max-w-[420px]"
                >
                  <label htmlFor="nav-search" className="sr-only">
                    Search products
                  </label>
                  <Search
                    className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink/50"
                    aria-hidden
                  />
                  <input
                    id="nav-search"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    type="text"
                    inputMode="search"
                    autoComplete="off"
                    placeholder="Search gear…"
                    className="h-11 w-full rounded-full border border-green-950/15 bg-transparent pl-11 pr-12 text-sm text-ink"
                  />
                  <button
                    type="submit"
                    aria-label="Search"
                    disabled={!searching}
                    className="absolute right-1 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full bg-green-950 text-paper transition hover:bg-green-800 disabled:cursor-default disabled:opacity-30"
                  >
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                </form>
                <span className="ml-auto flex items-center gap-2">
                  <Link
                    href="/wishlist"
                    onClick={closePanel}
                    aria-label={`Wishlist, ${savedCount} ${savedCount === 1 ? "item" : "items"} saved`}
                    className={`relative grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors ${
                      pathname === "/wishlist"
                        ? "border-green-700 bg-lime text-green-950"
                        : "border-green-950/15 text-ink hover:border-green-700 hover:text-green-700"
                    }`}
                  >
                    <Heart className={`h-[18px] w-[18px] ${savedCount > 0 ? "fill-current" : ""}`} aria-hidden />
                    {savedCount > 0 && (
                      <span className="pointer-events-none absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-green-950 px-1 font-mono text-[10px] font-bold leading-none text-lime ring-2 ring-paper">
                        {savedCount}
                      </span>
                    )}
                  </Link>
                  <ThemeToggle />
                </span>
              </div>

              {searching ? (
                <div className="mt-4 md:mt-5">
                  {results.length === 0 ? (
                    <p className="px-1 py-3 text-sm text-ink/70">
                      No matches for “{q.trim()}”. Press Enter to search the shop.
                    </p>
                  ) : (
                    <ul className="divide-y divide-ink/10">
                      {results.map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={`/product/${p.slug}`}
                            onClick={closePanel}
                            className="flex min-h-[56px] items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-green-950/5"
                          >
                            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#E6E8DF]">
                              <Image src={p.image} alt="" fill sizes="44px" className="object-cover" />
                            </span>
                            <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-ink">{p.name}</span>
                            <span className="shrink-0 font-mono text-sm font-semibold text-ink">{money(p.price)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    onClick={() => goSearch(q)}
                    className="mt-2 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-green-950 px-4 text-sm font-semibold text-paper transition-colors hover:bg-green-800"
                  >
                    See all results for “{q.trim()}”
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              ) : (
                <div className="mt-4 grid gap-5 md:mt-5 lg:grid-cols-[1.08fr_0.92fr] lg:gap-8">
                  {/* Left: category links as display type + the kit builder entry */}
                  <div className="min-w-0">
                    <nav aria-label="Categories" className="flex flex-col">
                      {LINKS.map((link, i) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={closePanel}
                          className="group flex items-center gap-3 border-b border-green-950/10 py-2 sm:py-2.5"
                        >
                          <span className="w-5 shrink-0 font-mono text-[11px] text-ink/40">0{i + 1}</span>
                          <span
                            aria-hidden
                            className="h-2 w-2 shrink-0 scale-0 rounded-full bg-lime transition-transform duration-300 ease-out group-hover:scale-100"
                          />
                          <span className="font-display text-[1.75rem] uppercase leading-[0.9] tracking-tight text-ink transition-transform duration-300 ease-out group-hover:translate-x-1 sm:text-[2.35rem]">
                            {link.label}
                          </span>
                          <span className="ml-auto hidden shrink-0 font-mono text-[11px] text-ink/45 sm:block">
                            {link.note}
                          </span>
                        </Link>
                      ))}
                    </nav>

                    {/* Kit builder: a prompt preview instead of a sparkle pill */}
                    <button
                      type="button"
                      onClick={onAskAI}
                      className="group mt-4 flex w-full items-center gap-3.5 rounded-2xl border border-green-950/10 bg-green-950/[0.04] p-3 text-left transition-colors hover:border-green-700 hover:bg-lime/35"
                    >
                      <span
                        aria-hidden
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-green-950 font-display text-[15px] tracking-[0.08em] text-lime"
                      >
                        AI
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-green-700">
                          Kit builder
                        </span>
                        <span className="mt-0.5 line-clamp-2 text-[13px] font-medium leading-snug text-ink sm:text-sm">
                          “Running kit under $200” — it picks the gear
                        </span>
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 shrink-0 text-ink/50 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                        aria-hidden
                      />
                    </button>
                  </div>

                  {/* Right: featured product */}
                  {FEATURED && (
                    <Link
                      href={`/product/${FEATURED.slug}`}
                      onClick={closePanel}
                      className="group flex items-center gap-3 self-start rounded-2xl border border-green-950/10 bg-[#E9EBE3] p-2.5 transition-colors hover:border-green-700 sm:block sm:p-0"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl sm:aspect-[16/10] sm:h-auto sm:w-full sm:rounded-none">
                        <Image
                          src={FEATURED.image}
                          alt={FEATURED.name}
                          fill
                          sizes="(min-width: 1024px) 480px, 96px"
                          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <span className="absolute left-2.5 top-2.5 hidden rounded-full bg-green-950/90 px-2.5 py-1 text-xs font-medium text-paper sm:inline-block">
                          {FEATURED.badge ?? "Featured"}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 items-center justify-between gap-3 sm:px-4 sm:py-3.5">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-green-700">
                            Featured
                          </p>
                          <p className="mt-0.5 truncate font-display text-lg leading-none tracking-wide text-ink sm:text-xl">
                            {FEATURED.name}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <p className="font-mono text-sm font-semibold text-ink">{money(FEATURED.price)}</p>
                          {FEATURED.wasPrice && (
                            <p className="font-mono text-xs text-ink/50 line-through">{money(FEATURED.wasPrice)}</p>
                          )}
                        </div>
                      </div>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </motion.nav>

        {/* ---------- "Added to cart" island pop ---------- */}
        <div className="pointer-events-none absolute inset-x-0 top-full z-10 flex justify-center">
          <AnimatePresence>
            {islandVisible && island && (
              <motion.div
                key={island.id}
                initial={{ opacity: 0, y: -14, scale: 0.86 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.92 }}
                transition={{ type: "spring", stiffness: 380, damping: 24 }}
                role="status"
                aria-live="polite"
                className="mt-3 inline-flex items-center gap-2 rounded-full border border-lime/40 bg-green-950 px-4 py-2.5 text-sm font-medium text-paper shadow-[0_16px_40px_-16px_rgba(4,18,11,0.7)]"
              >
                <Check className="h-4 w-4 text-lime" aria-hidden />
                {island.text}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
