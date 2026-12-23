"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, Star, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { CATEGORY_LABELS, getProduct } from "@/data/products";
import { money, pctOff } from "@/lib/format";
import { SPRING_PANEL } from "@/lib/motion";
import { MAX_QTY, useUI } from "@/lib/store";
import { useBodyLock, useDismiss } from "@/lib/useBodyLock";
import QtyStepper from "@/components/cart/QtyStepper";

/** Quick view: a small product preview on top of the current page. "Add to bag" still goes through the confirm dialog. */
export default function QuickViewDialog() {
  const slug = useUI((s) => s.quickView);
  const closeQuickView = useUI((s) => s.closeQuickView);
  const askConfirm = useUI((s) => s.askConfirm);
  const confirmOpen = useUI((s) => !!s.confirm);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);

  const product = slug ? getProduct(slug) : undefined;
  const [color, setColor] = useState<string | undefined>(undefined);
  const [size, setSize] = useState<string | undefined>(undefined);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!slug) return;
    if (document.activeElement instanceof HTMLElement) triggerRef.current = document.activeElement;
    const p = getProduct(slug);
    setColor(p && p.colors.length === 1 ? p.colors[0].name : undefined);
    setSize(undefined);
    setQty(1);
    const t = window.setTimeout(() => panelRef.current?.focus({ preventScroll: true }), 40);
    return () => window.clearTimeout(t);
  }, [slug]);

  // Whatever closes the dialog (X, Esc, outside click, adding to bag), focus goes back to the button that opened it.
  useEffect(() => {
    if (wasOpen.current && !slug) {
      const trigger = triggerRef.current;
      requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
    }
    wasOpen.current = !!slug;
  }, [slug]);

  const close = useCallback(() => closeQuickView(), [closeQuickView]);

  // While the confirm dialog sits on top, it owns outside-click and Esc.
  useDismiss(panelRef, close, !!slug && !confirmOpen);
  useBodyLock(!!slug);

  const off = product ? pctOff(product.price, product.wasPrice) : null;
  const rounded = product ? Math.round(product.rating) : 0;
  const maxQty = product ? Math.min(MAX_QTY, Math.max(1, product.stock)) : 1;

  return (
    <AnimatePresence>
      {slug && product && (
        <motion.div
          key="quickview"
          className="fixed inset-0 z-[84] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="absolute inset-0 bg-green-950/65 backdrop-blur-[2px]" aria-hidden onClick={close} />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="quickview-title"
            initial={{ y: 26, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 18, scale: 0.97, opacity: 0 }}
            transition={SPRING_PANEL}
            className="relative z-10 max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-paper text-ink shadow-2xl sm:max-h-[88svh] sm:rounded-3xl"
          >
            <button
              type="button"
              onClick={close}
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full bg-paper/90 text-ink shadow-[0_6px_16px_-8px_rgba(4,18,11,0.5)] hover:bg-lime"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>

            <div className="grid sm:grid-cols-[0.82fr_1fr]">
              {/* Photo */}
              <div className="relative aspect-[4/3] w-full bg-[#E6E8DF] sm:aspect-auto sm:min-h-[480px]">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(min-width: 640px) 340px, 100vw"
                  className="object-cover"
                />
                {off !== null && (
                  <span className="absolute left-4 top-4 rounded-full bg-lime px-3 py-1 font-mono text-sm font-bold text-green-950">
                    −{off}%
                  </span>
                )}
              </div>

              {/* Details */}
              <div className="flex flex-col p-5 sm:p-6">
                <p className="text-sm font-medium text-ink/70">{CATEGORY_LABELS[product.category]}</p>
                <h2 id="quickview-title" className="mt-1 font-display text-3xl leading-[0.95] tracking-tight sm:text-4xl">
                  {product.name}
                </h2>

                <div
                  className="mt-2.5 flex items-center gap-2"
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

                <div className="mt-4 flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-2xl font-semibold">{money(product.price)}</span>
                  {product.wasPrice && (
                    <span className="font-mono text-base text-ink/65 line-through">{money(product.wasPrice)}</span>
                  )}
                  {product.lowStock && (
                    <span className="text-sm font-semibold text-red-700">Only {product.stock} left</span>
                  )}
                </div>

                <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{product.blurb}</p>

                {product.colors.length > 1 && (
                  <fieldset className="mt-5">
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
                            <span
                              className="h-6 w-6 rounded-full border border-ink/10"
                              style={{ backgroundColor: c.hex }}
                              aria-hidden
                            />
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}
                {product.colors.length === 1 && (
                  <p className="mt-5 text-sm text-ink/75">
                    Color: <strong className="font-medium text-ink">{product.colors[0].name}</strong>
                  </p>
                )}

                {product.sizes.length > 0 && (
                  <fieldset className="mt-5">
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
                              selected
                                ? "border-green-700 bg-green-700 text-paper"
                                : "border-ink/15 hover:border-ink/50"
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <QtyStepper label={product.name} value={qty} max={maxQty} onChange={setQty} />
                  <button
                    type="button"
                    onClick={() => askConfirm([{ slug: product.slug, color, size, qty }], "Add to bag?")}
                    className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full bg-green-950 px-6 text-sm font-semibold text-paper transition hover:bg-green-800"
                  >
                    <Plus className="h-4 w-4" aria-hidden />
                    Add to bag
                  </button>
                </div>
                <p className="mt-2 text-xs text-ink/70">
                  You confirm color and size in the next step. Nothing is added before that.
                </p>

                <Link
                  href={`/product/${product.slug}`}
                  className="mt-4 inline-flex min-h-[44px] items-center self-start text-sm font-semibold text-green-700 underline underline-offset-4 hover:text-ink"
                >
                  View full details
                </Link>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
