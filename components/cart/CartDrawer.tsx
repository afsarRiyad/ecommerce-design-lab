"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, Trash2, Truck, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { getProduct } from "@/data/products";
import { FREE_SHIPPING_THRESHOLD, money, shippingFor } from "@/lib/format";
import { SPRING_PANEL } from "@/lib/motion";
import { cartSubtotal, lineUnitPrice, useCart, useUI } from "@/lib/store";
import { useBodyLock, useDismiss } from "@/lib/useBodyLock";
import QtyStepper from "@/components/cart/QtyStepper";

export default function CartDrawer() {
  const cartOpen = useUI((s) => s.cartOpen);
  const closeCart = useUI((s) => s.closeCart);
  const pushToast = useUI((s) => s.pushToast);
  const items = useCart((s) => s.items);
  const setQty = useCart((s) => s.setQty);
  const removeItem = useCart((s) => s.removeItem);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    closeCart();
    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>("[data-cart-trigger]")?.focus({ preventScroll: true })
    );
  };

  useDismiss(panelRef, close, cartOpen);
  useBodyLock(cartOpen);

  useEffect(() => {
    if (!cartOpen) return;
    const t = window.setTimeout(() => closeBtnRef.current?.focus({ preventScroll: true }), 60);
    return () => window.clearTimeout(t);
  }, [cartOpen]);

  const subtotal = cartSubtotal(items);
  const shipping = shippingFor(subtotal);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  const onRemove = (key: string) => {
    const removed = removeItem(key);
    if (!removed) return;
    const name = getProduct(removed.slug)?.name ?? "Item";
    pushToast({
      message: `${name} removed from bag`,
      action: {
        label: "Undo",
        run: () => useCart.getState().addLines([{ ...removed }]),
      },
    });
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          className="fixed inset-0 z-[80]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-green-950/55 backdrop-blur-[2px]" aria-hidden onClick={close} />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Your bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={SPRING_PANEL}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper text-ink shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-ink/10 px-5 py-4">
              <h2 className="font-display text-2xl leading-none">
                Your bag <span className="font-mono text-base align-middle text-ink/70">({items.length})</span>
              </h2>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={close}
                aria-label="Close bag"
                className="grid h-11 w-11 place-items-center rounded-full text-ink/70 hover:bg-green-950/5 hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            {items.length > 0 && (
              <div className="border-b border-ink/10 px-5 py-3">
                <div className="flex items-center gap-2 text-sm text-ink">
                  <Truck className="h-4 w-4 shrink-0 text-green-700" aria-hidden />
                  <span>
                    {remaining > 0 ? (
                      <>
                        Add <strong className="font-semibold">{money(remaining)}</strong> more for free shipping
                      </>
                    ) : (
                      <strong className="font-semibold text-green-700">Free shipping unlocked</strong>
                    )}
                  </span>
                </div>
                <div
                  className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-green-950/10"
                  role="progressbar"
                  aria-label="Free shipping progress"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                >
                  <div className="h-full rounded-full bg-green-700 transition-[width] duration-500" style={{ width: `${progress}%` }} />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-4 py-12 text-center">
                  <span className="grid h-16 w-16 place-items-center rounded-full bg-green-950/5 text-green-700">
                    <ShoppingBag className="h-7 w-7" aria-hidden />
                  </span>
                  <p className="font-display text-2xl">Your bag is empty</p>
                  <p className="max-w-xs text-sm text-ink/70">Pick a kit, confirm it, and it lands here.</p>
                  <Link
                    href="/shop"
                    onClick={close}
                    className="inline-flex min-h-[48px] items-center rounded-full bg-green-950 px-6 text-sm font-semibold text-paper hover:bg-green-800"
                  >
                    Shop everything
                  </Link>
                </div>
              ) : (
                <ul className="space-y-4">
                  {items.map((item) => {
                    const product = getProduct(item.slug);
                    if (!product) return null;
                    const price = lineUnitPrice(item);
                    return (
                      <li key={item.key} className="flex gap-3 border-b border-ink/10 pb-4 last:border-b-0">
                        <Link
                          href={`/product/${product.slug}`}
                          onClick={close}
                          className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-[#E6E8DF]"
                        >
                          <Image src={product.image} alt={product.name} fill sizes="80px" className="object-cover" />
                        </Link>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                href={`/product/${product.slug}`}
                                onClick={close}
                                className="block text-sm font-medium leading-snug hover:underline"
                              >
                                {product.name}
                              </Link>
                              <p className="mt-0.5 text-xs text-ink/70">
                                {[item.color, item.size].filter(Boolean).join(" · ") || "One size"}
                              </p>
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
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <QtyStepper
                              label={product.name}
                              value={item.qty}
                              max={10}
                              compact
                              onChange={(q) => setQty(item.key, q)}
                            />
                            <span className="font-mono text-sm font-semibold">{money(price * item.qty)}</span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-ink/10 bg-paper px-5 py-4">
                <dl className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-ink/75">Subtotal</dt>
                    <dd className="font-mono font-semibold">{money(subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-ink/75">Shipping</dt>
                    <dd className="font-mono font-semibold">{shipping === 0 ? "Free" : money(shipping)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-ink/10 pt-2 text-base">
                    <dt className="font-semibold">Total</dt>
                    <dd className="font-mono font-semibold">{money(subtotal + shipping)}</dd>
                  </div>
                </dl>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link
                    href="/cart"
                    onClick={close}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-ink/15 px-4 text-sm font-semibold hover:border-ink/45"
                  >
                    View bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={close}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-full bg-green-950 px-4 text-sm font-semibold text-paper hover:bg-green-800"
                  >
                    Checkout
                  </Link>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
