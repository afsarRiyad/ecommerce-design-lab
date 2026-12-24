"use client";

import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, Trash2, Truck } from "lucide-react";
import { getProduct } from "@/data/products";
import { FREE_SHIPPING_THRESHOLD, money, shippingFor } from "@/lib/format";
import { cartCount, cartSubtotal, lineUnitPrice, useCart, useUI } from "@/lib/store";
import QtyStepper from "@/components/cart/QtyStepper";

export default function CartPage() {
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const removeItem = useCart((s) => s.removeItem);
  const pushToast = useUI((s) => s.pushToast);
  const hydrated = useUI((s) => s.hydrated);

  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal);
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);
  const count = cartCount(items);

  const onRemove = (key: string) => {
    const removed = removeItem(key);
    if (!removed) return;
    const name = getProduct(removed.slug)?.name ?? "Item";
    pushToast({
      message: `${name} removed from bag`,
      action: { label: "Undo", run: () => useCart.getState().addLines([{ ...removed }]) },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-[0.95] tracking-tight sm:text-6xl">Your bag</h1>
          <p className="mt-2 text-[15px] text-ink/75">
            {count === 0 ? "Nothing in here yet." : `${count} ${count === 1 ? "item" : "items"} ready to go.`}
          </p>
        </div>
        <Link
          href="/shop"
          className="inline-flex min-h-[44px] items-center rounded-full border border-ink/15 px-5 text-sm font-semibold text-ink transition hover:border-green-700 hover:text-green-700"
        >
          Continue shopping
        </Link>
      </div>

      {!hydrated ? (
        <div className="mt-10" aria-busy="true">
          <div className="h-4 w-40 rounded skeleton" />
          <div className="mt-6 h-28 w-full rounded-2xl skeleton" />
          <div className="mt-4 h-28 w-full rounded-2xl skeleton" />
        </div>
      ) : items.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-ink/20 px-6 py-20 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-mint text-green-800">
            <ShoppingBag className="h-7 w-7" aria-hidden />
          </span>
          <p className="mt-4 font-display text-3xl">Your bag is empty</p>
          <p className="mt-2 max-w-sm text-sm text-ink/75">
            Start with the best sellers, or ask the AI kit builder to pick a set for your budget.
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex min-h-[48px] items-center rounded-full bg-green-950 px-6 text-sm font-semibold text-paper hover:bg-green-800"
          >
            Shop everything
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {items.map((item) => {
              const product = getProduct(item.slug);
              if (!product) return null;
              const price = lineUnitPrice(item);
              return (
                <li key={item.key} className="flex gap-4 py-5">
                  <Link
                    href={`/product/${product.slug}`}
                    className="relative h-28 w-24 shrink-0 overflow-hidden rounded-lg bg-[#E6E8DF] sm:h-32 sm:w-28"
                  >
                    <Image src={product.image} alt={product.name} fill sizes="112px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col gap-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/product/${product.slug}`}
                          className="text-base font-semibold leading-snug hover:text-green-700 hover:underline"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-1 text-sm text-ink/70">
                          {[item.color, item.size].filter(Boolean).join(" · ") || "One size"} ·{" "}
                          {money(price)} each
                        </p>
                        {product.lowStock && (
                          <p className="mt-1 text-xs font-semibold text-red-700">Only {product.stock} left</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(item.key)}
                        aria-label={`Remove ${product.name} from bag`}
                        className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink/65 hover:bg-red-50 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden />
                      </button>
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                      <QtyStepper
                        label={product.name}
                        value={item.qty}
                        max={10}
                        onChange={(q) => setQty(item.key, q)}
                      />
                      <span className="font-mono text-base font-semibold">{money(price * item.qty)}</span>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>

          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="on-dark rounded-2xl bg-green-900 p-6 text-paper">
              <h2 className="font-display text-2xl leading-none tracking-wide">Order summary</h2>

              <div className="mt-5">
                <div className="flex items-center gap-2 text-sm text-paper">
                  <Truck className="h-4 w-4 shrink-0 text-lime" aria-hidden />
                  <span>
                    {remaining > 0 ? (
                      <>
                        Add <strong className="font-semibold">{money(remaining)}</strong> more for free shipping
                      </>
                    ) : (
                      <strong className="font-semibold text-lime">Free shipping unlocked</strong>
                    )}
                  </span>
                </div>
                <div
                  className="mt-2 h-2 w-full overflow-hidden rounded-full bg-paper/15"
                  role="progressbar"
                  aria-label="Free shipping progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                >
                  <div className="h-full rounded-full bg-lime transition-[width] duration-500" style={{ width: `${progress}%` }} />
                </div>
              </div>

              <dl className="mt-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-paper/85">Subtotal</dt>
                  <dd className="font-mono font-semibold">{money(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-paper/85">Shipping</dt>
                  <dd className="font-mono font-semibold">{shipping === 0 ? "Free" : money(shipping)}</dd>
                </div>
                <div className="flex items-baseline justify-between border-t border-paper/15 pt-3">
                  <dt className="text-base font-semibold">Total</dt>
                  <dd className="font-mono text-2xl font-semibold text-lime">{money(total)}</dd>
                </div>
              </dl>

              <Link
                href="/checkout"
                className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center rounded-full bg-lime px-6 text-sm font-semibold text-green-950 transition hover:bg-paper"
              >
                Checkout
              </Link>
              <p className="mt-3 text-center text-xs text-paper/80">
                Demo store: totals are recalculated from catalog prices. No real payment.
              </p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
