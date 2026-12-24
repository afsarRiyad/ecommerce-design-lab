"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, Heart, Plus, Star } from "lucide-react";
import { CATEGORY_LABELS, type Product } from "@/data/products";
import { money, pctOff } from "@/lib/format";
import { useUI, useWishlist } from "@/lib/store";

interface ProductCardProps {
  product: Product;
  dark?: boolean;
  priority?: boolean;
}

export default function ProductCard({ product, dark = false, priority = false }: ProductCardProps) {
  const askConfirm = useUI((s) => s.askConfirm);
  const openQuickView = useUI((s) => s.openQuickView);
  const wishlist = useWishlist((s) => s.items);
  const toggleWishlist = useWishlist((s) => s.toggle);
  const saved = wishlist.includes(product.slug);
  const off = pctOff(product.price, product.wasPrice);
  const rounded = Math.round(product.rating);

  return (
    <article className="group relative flex flex-col">
      <div className="relative overflow-hidden rounded-lg">
        <Link
          href={`/product/${product.slug}`}
          aria-label={product.name}
          className="relative block aspect-[4/5] overflow-hidden bg-[#E6E8DF]"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 24vw, 48vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          {(off !== null || product.badge) && (
            <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
              {off !== null && (
                <span className="rounded-full bg-lime px-2.5 py-1 font-mono text-xs font-bold text-green-950">
                  −{off}%
                </span>
              )}
              {product.badge && (
                <span className="rounded-full bg-green-950/90 px-2.5 py-1 text-xs font-medium text-paper">
                  {product.badge}
                </span>
              )}
            </div>
          )}
        </Link>

        {/* Quick view: a round icon that drops in at the top-right on hover/focus (desktop). */}
        <button
          type="button"
          aria-label={`Quick view ${product.name}`}
          onClick={() => openQuickView(product.slug)}
          className="absolute right-3 top-3 z-10 hidden h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-[0_10px_24px_-10px_rgba(4,18,11,0.55)] transition-all duration-300 ease-out hover:bg-lime focus-visible:bg-lime md:inline-flex md:-translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100"
        >
          <Eye className="h-[18px] w-[18px]" aria-hidden />
        </button>

        {/* Desktop actions: a white box that rises from the bottom of the photo on hover or focus. */}
        <div className="absolute inset-x-0 bottom-0 z-10 hidden bg-white p-2.5 shadow-[0_-14px_30px_-16px_rgba(4,18,11,0.5)] transition-transform duration-300 ease-out md:block md:translate-y-[105%] md:group-hover:translate-y-0 md:group-focus-within:translate-y-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              aria-pressed={saved}
              onClick={() => toggleWishlist(product.slug)}
              className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors ${
                saved
                  ? "border-green-700 bg-lime text-green-950"
                  : "border-ink/15 bg-white text-ink hover:border-ink/40 hover:bg-lime/40"
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? "fill-green-950" : ""}`} aria-hidden />
              {saved ? "Saved" : "Wishlist"}
            </button>
            <button
              type="button"
              aria-label={`Quick add ${product.name} to bag`}
              onClick={() => askConfirm([{ slug: product.slug, qty: 1 }], "Add to bag?")}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-green-950 px-4 text-sm font-semibold text-paper transition-colors hover:bg-green-800"
            >
              <Plus className="h-4 w-4 text-lime" aria-hidden />
              Quick add
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-1 flex-col">
        <p className={`text-xs font-medium ${dark ? "text-paper/75" : "text-ink/70"}`}>
          {CATEGORY_LABELS[product.category]}
        </p>
        <h3 className="mt-0.5 text-[15px] font-semibold leading-snug">
          <Link
            href={`/product/${product.slug}`}
            className={`transition-colors ${dark ? "text-paper hover:text-lime" : "text-ink hover:text-green-700"}`}
          >
            {product.name}
          </Link>
        </h3>
        <div
          className="mt-1 flex items-center gap-1.5"
          aria-label={`Rated ${product.rating.toFixed(1)} out of 5 from ${product.reviews} reviews`}
        >
          <span className="flex" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${
                  i < rounded
                    ? dark
                      ? "fill-lime text-lime"
                      : "fill-green-600 text-green-600"
                    : dark
                      ? "text-paper/30"
                      : "text-ink/25"
                }`}
              />
            ))}
          </span>
          <span className={`font-mono text-xs ${dark ? "text-paper/75" : "text-ink/70"}`}>
            {product.rating.toFixed(1)} ({product.reviews})
          </span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className={`font-mono text-[15px] font-semibold ${dark ? "text-paper" : "text-ink"}`}>
            {money(product.price)}
          </span>
          {product.wasPrice && (
            <span className={`font-mono text-sm line-through ${dark ? "text-paper/70" : "text-ink/65"}`}>
              {money(product.wasPrice)}
            </span>
          )}
          {product.lowStock && (
            <span className={`text-xs font-semibold ${dark ? "text-red-300" : "text-red-700"}`}>
              Only {product.stock} left
            </span>
          )}
        </div>

        {/* Phone actions: a clean row under the price, no overlay on the photo. */}
        <div className="mt-3 flex items-center gap-2 md:hidden">
          <button
            type="button"
            aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            aria-pressed={saved}
            onClick={() => toggleWishlist(product.slug)}
            className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-colors ${
              saved ? "border-green-700 bg-lime text-green-950" : "border-ink/15 text-ink active:bg-lime/40"
            }`}
          >
            <Heart className={`h-[18px] w-[18px] ${saved ? "fill-green-950" : ""}`} aria-hidden />
          </button>
          <button
            type="button"
            aria-label={`Add ${product.name} to bag`}
            onClick={() => askConfirm([{ slug: product.slug, qty: 1 }], "Add to bag?")}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-green-950 px-4 text-sm font-semibold text-paper transition-colors active:bg-green-800"
          >
            Add to bag
          </button>
        </div>
      </div>
    </article>
  );
}
