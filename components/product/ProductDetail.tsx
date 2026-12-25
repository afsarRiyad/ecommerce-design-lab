"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, Plus, Star, Truck, Undo2 } from "lucide-react";
import { CATEGORY_LABELS, type Product } from "@/data/products";
import { money, pctOff } from "@/lib/format";
import { MAX_QTY, useUI, useWishlist } from "@/lib/store";
import ProductCard from "@/components/product/ProductCard";
import QtyStepper from "@/components/cart/QtyStepper";
import Reveal from "@/components/ui/Reveal";

interface ProductDetailProps {
  product: Product;
  related: Product[];
}

export default function ProductDetail({ product, related }: ProductDetailProps) {
  const askConfirm = useUI((s) => s.askConfirm);
  const wishlist = useWishlist((s) => s.items);
  const toggleWishlist = useWishlist((s) => s.toggle);
  const saved = wishlist.includes(product.slug);
  const [color, setColor] = useState<string | undefined>(
    product.colors.length === 1 ? product.colors[0].name : undefined
  );
  const [size, setSize] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);
  const [imageIndex, setImageIndex] = useState(0);
  const gallery = [product.image, ...(product.gallery ?? [])];
  const off = pctOff(product.price, product.wasPrice);
  const rounded = Math.round(product.rating);
  const maxQty = Math.min(MAX_QTY, Math.max(1, product.stock));

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-ink/75">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href="/" className="hover:text-green-700 hover:underline">
              Home
            </Link>
            <span aria-hidden> / </span>
          </li>
          <li>
            <Link href="/shop" className="hover:text-green-700 hover:underline">
              Shop
            </Link>
            <span aria-hidden> / </span>
          </li>
          <li>
            <Link href={`/shop?category=${product.category}`} className="hover:text-green-700 hover:underline">
              {CATEGORY_LABELS[product.category]}
            </Link>
            <span aria-hidden> / </span>
          </li>
          <li aria-current="page" className="text-ink">
            {product.name}
          </li>
        </ol>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#E6E8DF]">
            <Image
              src={gallery[imageIndex] ?? product.image}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
            {off !== null && (
              <span className="absolute left-4 top-4 rounded-full bg-lime px-3 py-1 font-mono text-sm font-bold text-green-950">
                −{off}%
              </span>
            )}
          </div>
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-3" role="group" aria-label="Product images">
              {gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setImageIndex(i)}
                  aria-label={`Show image ${i + 1} of ${gallery.length}`}
                  aria-pressed={i === imageIndex}
                  className={`relative h-24 w-20 overflow-hidden rounded-lg border-2 bg-[#E6E8DF] transition ${
                    i === imageIndex ? "border-green-700" : "border-transparent hover:border-ink/25"
                  }`}
                >
                  <Image src={src} alt="" fill sizes="80px" className={src.endsWith(".png") ? "object-contain p-1" : "object-cover"} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <p className="text-sm font-medium text-ink/70">{CATEGORY_LABELS[product.category]}</p>
          <h1 className="mt-1 font-display text-4xl leading-[0.95] tracking-tight sm:text-5xl">{product.name}</h1>

          <div
            className="mt-3 flex items-center gap-2"
            aria-label={`Rated ${product.rating.toFixed(1)} out of 5 from ${product.reviews} reviews`}
          >
            <span className="flex" aria-hidden>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star
                  key={i}
                  className={`h-4 w-4 ${i < rounded ? "fill-green-600 text-green-600" : "text-ink/25"}`}
                />
              ))}
            </span>
            <span className="font-mono text-sm text-ink/75">
              {product.rating.toFixed(1)} · {product.reviews} reviews
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-3xl font-semibold">{money(product.price)}</span>
            {product.wasPrice && (
              <span className="font-mono text-lg text-ink/65 line-through">{money(product.wasPrice)}</span>
            )}
            {product.lowStock && (
              <span className="text-sm font-semibold text-red-700">Only {product.stock} left — order soon</span>
            )}
          </div>

          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink/80">{product.blurb}</p>

          {/* Color */}
          {product.colors.length > 1 && (
            <fieldset className="mt-6">
              <legend className="mb-2 text-sm text-ink/75">
                Color: <strong className="font-medium text-ink">{color ?? "Choose one"}</strong>
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => {
                  const selected = color === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      aria-pressed={selected}
                      aria-label={c.name}
                      title={c.name}
                      onClick={() => setColor(selected ? undefined : c.name)}
                      className={`grid h-11 w-11 place-items-center rounded-full border-2 transition ${
                        selected
                          ? "border-green-700 ring-2 ring-green-700 ring-offset-2 ring-offset-paper"
                          : "border-ink/15 hover:border-ink/45"
                      }`}
                    >
                      <span className="h-6 w-6 rounded-full border border-ink/10" style={{ backgroundColor: c.hex }} aria-hidden />
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}
          {product.colors.length === 1 && (
            <p className="mt-6 text-sm text-ink/75">
              Color: <strong className="font-medium text-ink">{product.colors[0].name}</strong>
            </p>
          )}

          {/* Size */}
          {product.sizes.length > 0 && (
            <fieldset className="mt-6">
              <legend className="mb-2 text-sm text-ink/75">
                Size: <strong className="font-medium text-ink">{size ?? "Choose one"}</strong>
              </legend>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => {
                  const selected = size === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSize(selected ? undefined : s)}
                      className={`min-h-[44px] min-w-[48px] rounded-lg border px-3 text-sm font-medium transition ${
                        selected ? "border-green-700 bg-green-700 text-paper" : "border-ink/15 hover:border-ink/50"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {/* Qty + add */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <QtyStepper label={product.name} value={qty} max={maxQty} onChange={setQty} />
            <button
              type="button"
              onClick={() =>
                askConfirm(
                  [{ slug: product.slug, color, size, qty }],
                  "Add to bag?"
                )
              }
              className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-green-950 px-7 text-sm font-semibold text-paper transition hover:bg-green-800 sm:flex-none"
            >
              <Plus className="h-4 w-4" aria-hidden />
              Add to bag
            </button>
            <button
              type="button"
              aria-label={saved ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              aria-pressed={saved}
              onClick={() => toggleWishlist(product.slug)}
              className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border px-6 text-sm font-semibold transition-colors ${
                saved
                  ? "border-green-700 bg-lime text-green-950"
                  : "border-ink/15 bg-transparent text-ink hover:border-ink/40 hover:bg-lime/40"
              }`}
            >
              <Heart className={`h-4 w-4 ${saved ? "fill-green-950" : ""}`} aria-hidden />
              {saved ? "Saved" : "Wishlist"}
            </button>
          </div>
          <p className="mt-3 text-sm text-ink/70">
            You pick color and size in the confirm step. Nothing is added before you confirm.
          </p>

          <ul className="mt-7 space-y-2 border-t border-ink/10 pt-5 text-sm text-ink/80">
            <li className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-green-700" aria-hidden />
              Free shipping over $75 · orders ship within 48 hours
            </li>
            <li className="flex items-center gap-2">
              <Undo2 className="h-4 w-4 shrink-0 text-green-700" aria-hidden />
              30-day free returns · 2-year gear warranty
            </li>
          </ul>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24" aria-labelledby="related-title">
          <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <h2 id="related-title" className="font-display text-3xl leading-[0.95] tracking-tight sm:text-5xl">
              Complete the kit
            </h2>
            <Link
              href={`/shop?category=${product.category}`}
              className="inline-flex min-h-[44px] items-center rounded-full border border-ink/15 px-5 text-sm font-semibold text-ink transition hover:border-green-700 hover:text-green-700"
            >
              More {CATEGORY_LABELS[product.category].toLowerCase()}
            </Link>
          </Reveal>
          <Reveal stagger className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
            {related.map((p) => (
              <div key={p.slug} data-reveal>
                <ProductCard product={p} />
              </div>
            ))}
          </Reveal>
        </section>
      )}
    </div>
  );
}
