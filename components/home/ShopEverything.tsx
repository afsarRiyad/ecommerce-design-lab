import Link from "next/link";
import { products } from "@/data/products";
import ProductCard from "@/components/product/ProductCard";
import Reveal from "@/components/ui/Reveal";

export default function ShopEverything() {
  const top = [...products]
    .sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
    .slice(0, 8);

  return (
    <section className="bg-paper pb-20 pt-2 sm:pb-28" aria-labelledby="shop-everything-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2
            id="shop-everything-title"
            className="font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl"
          >
            Shop everything
          </h2>
          <Link
            href="/shop"
            className="inline-flex min-h-[44px] items-center rounded-full border border-ink/15 px-5 text-sm font-semibold text-ink transition hover:border-green-700 hover:text-green-700"
          >
            View all {products.length} products
          </Link>
        </Reveal>

        <Reveal stagger className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-4">
          {top.map((p) => (
            <div key={p.slug} data-reveal>
              <ProductCard product={p} />
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
