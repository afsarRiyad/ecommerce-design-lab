"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, PackageSearch, SlidersHorizontal, X } from "lucide-react";
import {
  ALL_COLORS,
  ALL_SIZES,
  CATEGORY_LABELS,
  PRICE_BUCKETS,
  products,
  type Category,
  type PriceBucketId,
} from "@/data/products";
import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/ui/Reveal";
import { useDismiss, useReturnFocus } from "@/lib/useBodyLock";

type SortId = "featured" | "price-asc" | "price-desc" | "rating";

const SORTS: Array<{ id: SortId; label: string }> = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
];

const CATEGORIES: Category[] = ["men", "women", "footwear", "gear"];

interface FilterState {
  category: Category | "all";
  price: PriceBucketId | "all";
  size: string;
  color: string;
  sort: SortId;
  q: string;
}

function parseCategory(v: string | null): Category | "all" {
  return v && (CATEGORIES as string[]).includes(v) ? (v as Category) : "all";
}
function parsePrice(v: string | null): PriceBucketId | "all" {
  return v && PRICE_BUCKETS.some((b) => b.id === v) ? (v as PriceBucketId) : "all";
}
function parseSort(v: string | null): SortId {
  return v && SORTS.some((s) => s.id === v) ? (v as SortId) : "featured";
}

function OptionButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-lg px-3 text-left text-sm transition ${
        active ? "bg-green-950/[0.07] font-semibold text-green-700" : "text-ink/80 hover:bg-green-950/5 hover:text-ink"
      }`}
    >
      <span>{children}</span>
      {active && <Check className="h-4 w-4 shrink-0" aria-hidden />}
    </button>
  );
}

export default function ShopClient() {
  const router = useRouter();
  const params = useSearchParams();
  const [filters, setFilters] = useState<FilterState>({
    category: "all",
    price: "all",
    size: "all",
    color: "all",
    sort: "featured",
    q: "",
  });
  const [loading, setLoading] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const filterBtnRef = useRef<HTMLButtonElement>(null);

  // URL → state (deep links, back/forward, footer links).
  useEffect(() => {
    setFilters({
      category: parseCategory(params.get("category")),
      price: parsePrice(params.get("price")),
      size: params.get("size") ?? "all",
      color: params.get("color") ?? "all",
      sort: parseSort(params.get("sort")),
      q: params.get("q") ?? "",
    });
  }, [params]);

  const apply = (patch: Partial<FilterState>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    const p = new URLSearchParams();
    if (next.category !== "all") p.set("category", next.category);
    if (next.price !== "all") p.set("price", next.price);
    if (next.size !== "all") p.set("size", next.size);
    if (next.color !== "all") p.set("color", next.color);
    if (next.sort !== "featured") p.set("sort", next.sort);
    if (next.q.trim()) p.set("q", next.q.trim());
    const qs = p.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  };

  const clearAll = () => {
    setFilters({ category: "all", price: "all", size: "all", color: "all", sort: "featured", q: "" });
    router.replace("/shop", { scroll: false });
  };

  // Short skeleton state while the filtered list settles.
  const filterKey = `${filters.category}|${filters.price}|${filters.size}|${filters.color}|${filters.sort}|${filters.q}`;
  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 260);
    return () => window.clearTimeout(t);
  }, [filterKey]);

  useDismiss(sheetRef, () => setSheetOpen(false), sheetOpen, [filterBtnRef]);
  useReturnFocus(sheetOpen, filterBtnRef);

  const activeCount =
    (filters.category !== "all" ? 1 : 0) +
    (filters.price !== "all" ? 1 : 0) +
    (filters.size !== "all" ? 1 : 0) +
    (filters.color !== "all" ? 1 : 0) +
    (filters.q.trim() ? 1 : 0);

  const result = useMemo(() => {
    const tokens = filters.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let list = products.filter((p) => {
      if (filters.category !== "all" && p.category !== filters.category) return false;
      if (filters.price !== "all") {
        const bucket = PRICE_BUCKETS.find((b) => b.id === filters.price);
        if (bucket && (p.price < bucket.min || p.price > bucket.max)) return false;
      }
      if (filters.size !== "all" && !p.sizes.includes(filters.size)) return false;
      if (filters.color !== "all" && !p.colors.some((c) => c.name === filters.color)) return false;
      if (tokens.length) {
        const hay = `${p.name} ${p.category} ${p.tags.join(" ")} ${p.blurb}`.toLowerCase();
        if (!tokens.every((t) => hay.includes(t))) return false;
      }
      return true;
    });
    list = [...list];
    if (filters.sort === "price-asc") list.sort((a, b) => a.price - b.price);
    else if (filters.sort === "price-desc") list.sort((a, b) => b.price - a.price);
    else if (filters.sort === "rating") list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    return list;
  }, [filters]);

  const filterPanel = (
    <div className="space-y-6">
      <fieldset>
        <legend className="mb-1 text-sm font-semibold text-ink">Category</legend>
        <OptionButton active={filters.category === "all"} onClick={() => apply({ category: "all" })}>
          All categories
        </OptionButton>
        {CATEGORIES.map((c) => (
          <OptionButton key={c} active={filters.category === c} onClick={() => apply({ category: c })}>
            {CATEGORY_LABELS[c]}
          </OptionButton>
        ))}
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-sm font-semibold text-ink">Price</legend>
        <OptionButton active={filters.price === "all"} onClick={() => apply({ price: "all" })}>
          Any price
        </OptionButton>
        {PRICE_BUCKETS.map((b) => (
          <OptionButton key={b.id} active={filters.price === b.id} onClick={() => apply({ price: b.id })}>
            {b.label}
          </OptionButton>
        ))}
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-sm font-semibold text-ink">Size</legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={filters.size === "all"}
            onClick={() => apply({ size: "all" })}
            className={`min-h-[44px] rounded-lg border px-3 text-sm font-medium transition ${
              filters.size === "all"
                ? "border-green-700 bg-green-700 text-paper"
                : "border-ink/15 text-ink hover:border-ink/50"
            }`}
          >
            Any
          </button>
          {ALL_SIZES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={filters.size === s}
              onClick={() => apply({ size: s })}
              className={`min-h-[44px] min-w-[44px] rounded-lg border px-2.5 text-sm font-medium transition ${
                filters.size === s
                  ? "border-green-700 bg-green-700 text-paper"
                  : "border-ink/15 text-ink hover:border-ink/50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-sm font-semibold text-ink">Color</legend>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            aria-pressed={filters.color === "all"}
            onClick={() => apply({ color: "all" })}
            className={`min-h-[44px] rounded-lg border px-3 text-sm font-medium transition ${
              filters.color === "all"
                ? "border-green-700 bg-green-700 text-paper"
                : "border-ink/15 text-ink hover:border-ink/50"
            }`}
          >
            Any
          </button>
          {ALL_COLORS.map((c) => {
            const active = filters.color === c.name;
            return (
              <button
                key={c.name}
                type="button"
                aria-pressed={active}
                aria-label={c.name}
                title={c.name}
                onClick={() => apply({ color: active ? "all" : c.name })}
                className={`grid h-11 w-11 place-items-center rounded-full border-2 transition ${
                  active ? "border-green-700 ring-2 ring-green-700 ring-offset-2 ring-offset-paper" : "border-ink/15 hover:border-ink/45"
                }`}
              >
                <span className="h-6 w-6 rounded-full border border-ink/10" style={{ backgroundColor: c.hex }} aria-hidden />
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">Shop everything</h1>
          <p className="mt-2 max-w-xl text-[15px] text-ink/75">
            Every piece in the store on one page. Filter it down, sort it your way, no pagination.
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <span className="text-ink/75">Sort</span>
          <select
            value={filters.sort}
            onChange={(e) => apply({ sort: parseSort(e.target.value) })}
            className="h-11 rounded-full border border-ink/15 bg-paper px-4 text-sm font-medium text-ink"
          >
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {filters.q.trim() && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-ink/75">Search:</span>
          <span className="inline-flex items-center gap-2 rounded-full bg-green-950/[0.07] px-3 py-1.5 font-medium text-ink">
            “{filters.q.trim()}”
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => apply({ q: "" })}
              className="grid h-6 w-6 place-items-center rounded-full hover:bg-green-950/10"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          </span>
        </div>
      )}

      <div className="mt-8 flex flex-col gap-8 lg:flex-row">
        {/* Desktop filter rail */}
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-28 rounded-2xl border border-ink/10 bg-paper p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-xl leading-none tracking-wide">Filters</p>
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="min-h-[36px] rounded-full px-2 text-sm font-semibold text-green-700 underline underline-offset-2 hover:text-ink"
                >
                  Clear all
                </button>
              )}
            </div>
            {filterPanel}
          </div>
        </aside>

        {/* Results */}
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-ink/75" aria-live="polite">
              {loading ? "Loading products…" : `${result.length} ${result.length === 1 ? "product" : "products"}`}
            </p>
            <button
              ref={filterBtnRef}
              type="button"
              onClick={() => setSheetOpen(true)}
              aria-expanded={sheetOpen}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-ink/15 px-4 text-sm font-semibold text-ink lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
              Filters{activeCount > 0 ? ` (${activeCount})` : ""}
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-3" aria-hidden>
              {Array.from({ length: 9 }).map((_, i) => (
                <div key={i}>
                  <div className="skeleton aspect-[4/5] w-full rounded-lg" />
                  <div className="skeleton mt-3 h-3.5 w-1/3 rounded" />
                  <div className="skeleton mt-2 h-4 w-3/4 rounded" />
                  <div className="skeleton mt-2 h-4 w-1/4 rounded" />
                </div>
              ))}
            </div>
          ) : result.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/20 px-6 py-16 text-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-green-950/5 text-green-700">
                <PackageSearch className="h-7 w-7" aria-hidden />
              </span>
              <p className="mt-4 font-display text-2xl">Nothing matches those filters</p>
              <p className="mt-2 max-w-sm text-sm text-ink/75">
                Try a wider price range, clear a size or color, or start over with the full catalog.
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 inline-flex min-h-[48px] items-center rounded-full bg-green-950 px-6 text-sm font-semibold text-paper hover:bg-green-800"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <Reveal key={filterKey} stagger className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3">
              {result.map((p) => (
                <div key={p.slug} data-reveal>
                  <ProductCard product={p} />
                </div>
              ))}
            </Reveal>
          )}
        </div>
      </div>

      {/* Mobile filter bottom sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-[78] lg:hidden">
          <div className="absolute inset-0 bg-green-950/60 backdrop-blur-[2px]" aria-hidden onClick={() => setSheetOpen(false)} />
          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-label="Filters"
            className="absolute inset-x-0 bottom-0 flex max-h-[84svh] flex-col rounded-t-3xl bg-paper text-ink shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-3">
              <p className="font-display text-2xl leading-none">Filters</p>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close filters"
                className="grid h-11 w-11 place-items-center rounded-full text-ink/70 hover:bg-green-950/5"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-4">{filterPanel}</div>
            <div className="flex items-center gap-3 border-t border-ink/10 px-5 py-4">
              {activeCount > 0 && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="min-h-[48px] rounded-full border border-ink/15 px-4 text-sm font-semibold text-ink hover:border-ink/45"
                >
                  Clear all
                </button>
              )}
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="min-h-[48px] flex-1 rounded-full bg-green-950 px-5 text-sm font-semibold text-paper hover:bg-green-800"
              >
                Show {result.length} {result.length === 1 ? "product" : "products"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Server-rendered fallback while the client filter bar hydrates. */
export function ShopSkeletonFallback() {
  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <h1 className="font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">Shop everything</h1>
      <p className="mt-2 max-w-xl text-[15px] text-ink/75">
        Every piece in the store on one page. Filter it down, sort it your way, no pagination.
      </p>
      <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}>
            <div className="skeleton aspect-[4/5] w-full rounded-lg" />
            <div className="skeleton mt-3 h-4 w-2/3 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
