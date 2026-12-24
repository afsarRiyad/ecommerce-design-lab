"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { getProduct } from "@/data/products";
import { useWishlist } from "@/lib/store";
import ProductCard from "@/components/product/ProductCard";

export default function WishlistClient() {
  const items = useWishlist((s) => s.items);
  const clear = useWishlist((s) => s.clear);
  const saved = items.map((slug) => getProduct(slug)).filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-green-700">Saved gear</p>
          <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">Your wishlist</h1>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink/75">
            {saved.length === 0
              ? "Tap the heart on any product to keep it here for later."
              : `${saved.length} ${saved.length === 1 ? "piece" : "pieces"} saved. Hearts stay on this device.`}
          </p>
        </div>
        {saved.length > 0 && (
          <button
            type="button"
            onClick={clear}
            className="inline-flex min-h-[44px] items-center rounded-full border border-green-950/15 px-5 text-sm font-semibold text-ink transition-colors hover:border-green-700 hover:text-green-700"
          >
            Remove all
          </button>
        )}
      </div>

      {saved.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-green-950/15 px-6 py-16 text-center sm:py-20">
          <span className="grid h-14 w-14 place-items-center rounded-full bg-lime text-green-950">
            <Heart className="h-6 w-6" aria-hidden />
          </span>
          <h2 className="mt-5 font-display text-2xl uppercase tracking-wide sm:text-3xl">Nothing saved yet</h2>
          <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-ink/70">
            Browse the catalog and tap the heart on anything you want to come back to.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-[52px] items-center gap-2 rounded-full bg-green-950 px-7 text-sm font-semibold text-paper transition-colors hover:bg-green-800"
          >
            <ShoppingBag className="h-4 w-4 text-lime" aria-hidden />
            Shop everything
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {saved.map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
