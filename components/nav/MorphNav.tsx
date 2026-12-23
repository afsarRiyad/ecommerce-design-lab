"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { Check, Menu, Search, ShoppingBag, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { products, type Product } from "@/data/products";
import { money } from "@/lib/format";
import { SPRING_NAV, SPRING_PANEL } from "@/lib/motion";
import { cartCount, useCart, useUI } from "@/lib/store";
import { useBodyLock, useDismiss, useReturnFocus } from "@/lib/useBodyLock";
import ThemeToggle from "@/components/ui/ThemeToggle";

const LINKS = [
  { href: "/shop", label: "Shop", primary: true },
  { href: "/shop?category=men", label: "Men", primary: false },
  { href: "/shop?category=women", label: "Women", primary: false },
  { href: "/shop?category=footwear", label: "Footwear", primary: false },
  { href: "/about", label: "About", primary: true },
];

const MENU_LINKS = [...LINKS, { href: "/shop?category=gear", label: "Gear" }];

const SUGGESTIONS = ["running", "hoodie", "football", "yoga", "sneakers", "strength"];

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
      className={`shrink-0 items-center gap-2 rounded-full bg-green-950 pl-4 pr-1.5 text-paper transition hover:bg-green-800 ${className}`}
    >
      <ShoppingBag className="h-[18px] w-[18px]" aria-hidden />
      <span className="text-sm font-semibold">Bag</span>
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
  const bump = useUI((s) => s.bump);
  const menuOpen = useUI((s) => s.menuOpen);
  const searchOpen = useUI((s) => s.searchOpen);
  const setMenu = useUI((s) => s.setMenu);
  const setSearch = useUI((s) => s.setSearch);
  const openCart = useUI((s) => s.openCart);
  const openAI = useUI((s) => s.openAI);
  const island = useUI((s) => s.island);

  const { scrollY } = useScroll();
  const [big, setBig] = useState(false);
  const [atBottom, setAtBottom] = useState(false);
  // On phones the nav floats over the footer at the end of the page, so it fades out when the bottom is reached.
  const checkBottom = (y: number) => {
    if (window.innerWidth >= 768) {
      setAtBottom((prev) => (prev ? false : prev));
      return;
    }
    const remaining = document.documentElement.scrollHeight - window.innerHeight - y;
    const next = remaining < Math.max(120, window.innerHeight * 0.16);
    setAtBottom((prev) => (prev === next ? prev : next));
  };
  useMotionValueEvent(scrollY, "change", (v) => {
    const next = v > 90;
    setBig((prev) => (prev === next ? prev : next));
    checkBottom(v);
  });
  useEffect(() => {
    const onResize = () => checkBottom(window.scrollY);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const menuRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const searchBtnRef = useRef<HTMLButtonElement>(null);
  const mobileSearchBtnRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");

  const reduce = useReducedMotion();
  const closeMenu = () => setMenu(false);
  const closeSearchPanel = () => setSearch(false);
  useBodyLock(menuOpen);
  useDismiss(menuRef, closeMenu, menuOpen, [menuBtnRef]);
  useReturnFocus(menuOpen, menuBtnRef);
  useDismiss(searchPanelRef, closeSearchPanel, searchOpen, [searchBtnRef, mobileSearchBtnRef]);
  useReturnFocus(searchOpen, () =>
    searchBtnRef.current && searchBtnRef.current.offsetParent !== null ? searchBtnRef.current : mobileSearchBtnRef.current
  );

  useEffect(() => {
    setMenu(false);
    setSearch(false);
    setQ("");
  }, [pathname, setMenu, setSearch]);

  const [islandVisible, setIslandVisible] = useState(false);
  useEffect(() => {
    if (!island) return;
    setIslandVisible(true);
    const t = window.setTimeout(() => setIslandVisible(false), 2400);
    return () => window.clearTimeout(t);
  }, [island]);

  const results = useMemo(() => filterProducts(q), [q]);

  const goSearch = (term: string, close: () => void) => {
    const t = term.trim();
    if (!t) return;
    close();
    router.push(`/shop?q=${encodeURIComponent(t)}`);
  };

  const isActive = (href: string) => pathname === href;
  const hideNav = atBottom && !menuOpen && !searchOpen;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-2 pt-3 sm:px-4 sm:pt-4">
      <div className="relative w-full max-w-[1140px]">
        <motion.nav
          aria-label="Main"
          initial={false}
          animate={{
            maxWidth: searchOpen ? 430 : big ? 1120 : 780,
            paddingLeft: big ? 22 : 8,
            paddingRight: big ? 18 : 8,
            paddingTop: big ? 10 : 7,
            paddingBottom: big ? 10 : 7,
            gap: big ? 10 : 6,
            opacity: hideNav ? 0 : 1,
          }}
          transition={{ ...SPRING_NAV, opacity: { duration: 0.22, ease: "easeOut" } }}
          aria-hidden={hideNav || undefined}
          className={`relative z-20 mx-auto flex w-full items-center rounded-full border border-green-950/10 bg-paper/95 text-ink shadow-[0_14px_40px_-20px_rgba(4,18,11,0.55)] backdrop-blur-sm ${
            hideNav ? "pointer-events-none" : "pointer-events-auto"
          }`}
        >
          {/* ---------- Desktop / tablet ---------- */}
          <div className="hidden min-w-0 flex-1 items-center md:flex">
            <motion.span
              className="shrink-0 origin-left"
              initial={false}
              animate={{ scale: big ? 1.08 : 1 }}
              transition={SPRING_NAV}
            >
              <Link
                href="/"
                aria-label="APEXFIT home"
                className="inline-flex items-baseline rounded-full py-2 pl-1 pr-1 font-display text-[22px] leading-none tracking-wide"
              >
                APEXFIT<span className="text-green-700">.</span>
              </Link>
            </motion.span>

            {/* Links fold away while search is open so the pill collapses around the logo. */}
            <motion.div
              initial={false}
              animate={{ width: searchOpen ? 0 : "auto", opacity: searchOpen ? 0 : 1 }}
              transition={SPRING_NAV}
              aria-hidden={searchOpen || undefined}
              className={`ml-2 overflow-hidden ${searchOpen ? "pointer-events-none" : ""}`}
            >
              <ul className="flex items-center gap-0.5">
                {LINKS.map((link) => {
                  const active = isActive(link.href);
                  return (
                    <li key={link.href} className={link.primary ? "block" : "hidden lg:block"}>
                      <Link
                        href={link.href}
                        aria-current={active ? "page" : undefined}
                        className={`inline-flex min-h-[40px] items-center whitespace-nowrap rounded-full px-3 text-sm transition ${
                          active
                            ? "bg-green-950/[0.06] font-semibold text-green-700"
                            : "text-ink/80 hover:bg-green-950/5 hover:text-ink"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </motion.div>

            <button
              ref={searchBtnRef}
              type="button"
              aria-label={searchOpen ? "Close search" : "Search products"}
              aria-expanded={searchOpen}
              onClick={() => setSearch(!searchOpen)}
              className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-full bg-green-950/[0.06] text-ink transition hover:bg-green-950/10"
            >
              {searchOpen ? <X className="h-5 w-5" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
            </button>

            <button
              type="button"
              onClick={openAI}
              className="ml-1 inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-green-950/15 px-4 text-sm font-semibold text-ink transition hover:border-green-700 hover:bg-lime/40"
            >
              <Sparkles className="h-4 w-4 text-green-700" aria-hidden />
              Ask AI
            </button>

            <motion.span
              initial={false}
              animate={{ width: searchOpen ? 0 : "auto", opacity: searchOpen ? 0 : 1, marginLeft: searchOpen ? 0 : 4 }}
              transition={SPRING_NAV}
              aria-hidden={searchOpen || undefined}
              className={`inline-flex shrink-0 items-center overflow-hidden ${searchOpen ? "pointer-events-none" : ""}`}
            >
              <ThemeToggle />
            </motion.span>
            <BagButton count={count} bump={bump} onClick={openCart} className="ml-1 inline-flex h-11" />
          </div>

          {/* ---------- Mobile ---------- */}
          <div className="flex w-full items-center md:hidden">
            <Link
              href="/"
              aria-label="APEXFIT home"
              className="inline-flex items-baseline rounded-full px-1.5 py-2 font-display text-[21px] leading-none tracking-wide"
            >
              APEXFIT<span className="text-green-700">.</span>
            </Link>
            <div className="ml-auto flex items-center gap-1">
              <button
                ref={mobileSearchBtnRef}
                type="button"
                aria-label={searchOpen ? "Close search" : "Search products"}
                aria-expanded={searchOpen}
                onClick={() => setSearch(!searchOpen)}
                className="grid h-11 w-11 place-items-center rounded-full bg-green-950/[0.06] text-ink transition hover:bg-green-950/10"
              >
                {searchOpen ? <X className="h-5 w-5" aria-hidden /> : <Search className="h-5 w-5" aria-hidden />}
              </button>
              <BagButton count={count} bump={bump} onClick={openCart} className="inline-flex h-11" />
              <button
                ref={menuBtnRef}
                type="button"
                aria-label={menuOpen ? "Close menu" : "Open menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenu(!menuOpen)}
                className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-green-950/5"
              >
                {menuOpen ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
              </button>
            </div>
          </div>
        </motion.nav>

        {/* ---------- Mobile menu: full-screen sheet that opens in a circle from the menu button ---------- */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              ref={menuRef}
              key="mobile-menu"
              initial={{ clipPath: "circle(0% at calc(100% - 40px) 46px)" }}
              animate={{ clipPath: "circle(150% at calc(100% - 40px) 46px)" }}
              exit={{ clipPath: "circle(0% at calc(100% - 40px) 46px)" }}
              transition={reduce ? { duration: 0.01 } : { duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
              className="pointer-events-auto fixed inset-0 z-10 flex flex-col overflow-y-auto bg-green-950 px-6 pb-10 pt-28 text-paper md:hidden"
            >
              <nav aria-label="Menu" className="flex flex-col">
                {MENU_LINKS.map((link, i) => (
                  <motion.div
                    key={link.href}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, y: 34 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={
                      reduce ? { duration: 0.01 } : { delay: 0.18 + i * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }
                    }
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMenu(false)}
                      className="group flex items-baseline gap-4 border-b border-paper/10 py-3.5"
                    >
                      <span className="font-mono text-xs text-lime">0{i + 1}</span>
                      <span className="font-display text-[2.5rem] uppercase leading-none tracking-tight transition-colors group-hover:text-lime">
                        {link.label}
                      </span>
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <motion.div
                initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={
                  reduce ? { duration: 0.01 } : { delay: 0.18 + MENU_LINKS.length * 0.05, duration: 0.5, ease: [0.22, 1, 0.36, 1] }
                }
                className="mt-8 flex flex-col gap-3"
              >
                <button
                  type="button"
                  onClick={() => {
                    setMenu(false);
                    openAI();
                  }}
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-lime px-5 text-sm font-semibold text-green-950 transition-colors hover:bg-[#b9e22e]"
                >
                  <Sparkles className="h-4 w-4" aria-hidden />
                  Ask AI to build a kit
                </button>
                <ThemeToggle variant="row" />
              </motion.div>
              <p className="mt-auto pt-10 font-mono text-xs text-paper/55">Free shipping over $75 · 30-day returns</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ---------- Search panel: drops from the top under the nav ---------- */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              ref={searchPanelRef}
              initial={{ y: "-100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "-100%" }}
              transition={SPRING_PANEL}
              className="pointer-events-auto fixed inset-x-0 top-0 z-10 rounded-b-3xl border-b border-lime/20 bg-green-950 pb-4 pt-[84px] text-paper shadow-[0_28px_70px_-24px_rgba(4,18,11,0.75)] sm:pt-[92px]"
            >
              <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  goSearch(q, () => setQ(""));
                }}
                className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
              >
                <label htmlFor="nav-search" className="sr-only">
                  Search products
                </label>
                <div className="min-w-0 basis-full sm:flex-1 sm:basis-0">
                  <input
                    id="nav-search"
                    ref={searchInputRef}
                    autoFocus
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    type="text"
                    inputMode="search"
                    autoComplete="off"
                    placeholder="Search shoes, hoodies, running gear..."
                    className="h-[52px] w-full rounded-full border border-lime/70 bg-green-900/70 px-5 text-[15px] text-paper placeholder:text-paper/60"
                  />
                </div>
                <button
                  type="submit"
                  className="h-[52px] flex-1 rounded-full bg-lime px-6 text-sm font-semibold text-green-950 transition-colors hover:bg-paper sm:flex-none"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={closeSearchPanel}
                  className="h-[52px] flex-1 rounded-full border border-paper/25 px-6 text-sm font-semibold text-paper transition-colors hover:border-lime hover:text-lime sm:flex-none"
                >
                  Close
                </button>
              </form>
              {q.trim().length === 0 ? (
                <div className="mt-3 flex flex-wrap items-center gap-2 px-1 pb-1">
                  <span className="sr-only">Suggested searches</span>
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setQ(s);
                        searchInputRef.current?.focus();
                      }}
                      className="rounded-full border border-paper/20 px-3.5 py-1.5 text-xs text-paper/80 transition-colors hover:border-lime hover:text-lime"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-3 border-t border-paper/10 pt-2">
                  {results.length === 0 ? (
                    <p className="px-3 py-3 text-sm text-paper/70">
                      No matches for “{q.trim()}”. Press Enter to search the shop.
                    </p>
                  ) : (
                    <ul className="divide-y divide-paper/10">
                      {results.map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={`/product/${p.slug}`}
                            onClick={() => setQ("")}
                            className="flex min-h-[56px] items-center gap-3 rounded-xl px-2 py-1.5 hover:bg-paper/10"
                          >
                            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[#E6E8DF]">
                              <Image src={p.image} alt="" fill sizes="44px" className="object-cover" />
                            </span>
                            <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-paper">{p.name}</span>
                            <span className="shrink-0 font-mono text-sm font-semibold text-paper">{money(p.price)}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button
                    type="button"
                    onClick={() => goSearch(q, () => setQ(""))}
                    className="mt-1 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-lime px-3 text-sm font-semibold text-green-950 transition-colors hover:bg-paper"
                  >
                    See all results for “{q.trim()}”
                  </button>
                </div>
              )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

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
