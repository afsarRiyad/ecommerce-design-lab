"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getProduct } from "@/data/products";
import { money } from "@/lib/format";
import { SPRING_PANEL } from "@/lib/motion";
import { MAX_QTY, useCart, useUI, type ConfirmLine } from "@/lib/store";
import { useBodyLock, useDismiss } from "@/lib/useBodyLock";
import { flyToCart } from "@/components/cart/FlyToCart";
import QtyStepper from "@/components/cart/QtyStepper";

type EditableLine = { slug: string; color?: string; size?: string; qty: number };

export default function ConfirmAddDialog() {
  const confirm = useUI((s) => s.confirm);
  const closeConfirm = useUI((s) => s.closeConfirm);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [lines, setLines] = useState<EditableLine[]>([]);

  useEffect(() => {
    if (!confirm) return;
    if (document.activeElement instanceof HTMLElement) triggerRef.current = document.activeElement;
    setLines(
      confirm.lines.map((l) => {
        const p = getProduct(l.slug);
        const color = l.color ?? (p && p.colors.length === 1 ? p.colors[0].name : undefined);
        return { slug: l.slug, color, size: l.size, qty: Math.max(1, Math.min(MAX_QTY, l.qty ?? 1)) };
      })
    );
    const t = window.setTimeout(() => panelRef.current?.focus(), 40);
    return () => window.clearTimeout(t);
  }, [confirm]);

  const cancel = () => {
    closeConfirm();
    const trigger = triggerRef.current;
    requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
  };

  useDismiss(panelRef, cancel, !!confirm);
  useBodyLock(!!confirm);

  const rows = useMemo(
    () =>
      lines
        .map((line) => ({ line, product: getProduct(line.slug) }))
        .filter((r): r is { line: EditableLine; product: NonNullable<ReturnType<typeof getProduct>> } => !!r.product),
    [lines]
  );

  const missing = rows.flatMap(({ line, product }) => {
    const out: string[] = [];
    if (product.colors.length > 1 && !line.color) out.push("color");
    if (product.sizes.length > 0 && !line.size) out.push("size");
    return out;
  });
  const needsColor = missing.includes("color");
  const needsSize = missing.includes("size");
  const valid = rows.length > 0 && missing.length === 0;
  const total = rows.reduce((sum, { line, product }) => sum + product.price * line.qty, 0);

  let reason = "";
  if (!valid && rows.length > 0) {
    const single = rows.length === 1 ? ` for ${rows[0].product.name}` : "";
    if (needsColor && needsSize) reason = `Choose a color and size${single} to continue.`;
    else if (needsSize) reason = `Choose a size${single} to continue.`;
    else if (needsColor) reason = `Choose a color${single} to continue.`;
  }

  const patch = (index: number, next: Partial<EditableLine>) =>
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...next } : l)));

  const onConfirm = () => {
    if (!valid) return;
    const { previous, added } = useCart.getState().addLines(lines);
    const firstImage = getProduct(added[0]?.slug ?? "")?.image ?? "";
    const label =
      added.length > 1
        ? `${added.length} items added to bag`
        : `${getProduct(added[0]?.slug ?? "")?.name ?? "Item"} added to bag`;
    closeConfirm();
    const ui = useUI.getState();
    ui.closeQuickView();
    ui.triggerBump();
    ui.setIsland(added.length > 1 ? `${added.length} items added` : "Added to bag");
    flyToCart(firstImage);
    ui.pushToast({
      message: label,
      action: { label: "Undo", run: () => useCart.getState().setItems(previous) },
    });
    const trigger = triggerRef.current;
    requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
  };

  const title = confirm?.title ?? "Add to bag?";

  return (
    <AnimatePresence>
      {confirm && (
        <motion.div
          className="fixed inset-0 z-[88] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="absolute inset-0 bg-green-950/65 backdrop-blur-[2px]" aria-hidden />
          <motion.div
            ref={panelRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            initial={{ y: 26, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: 18, scale: 0.97, opacity: 0 }}
            transition={SPRING_PANEL}
            className="relative z-10 max-h-[90svh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-paper p-5 text-ink shadow-2xl outline-none sm:rounded-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <h2 id="confirm-title" className="font-display text-2xl leading-tight sm:text-3xl">
                {title}
              </h2>
              <button
                type="button"
                onClick={cancel}
                aria-label="Cancel and close"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink/70 hover:bg-green-950/5 hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden />
              </button>
            </div>

            <div className="mt-3 space-y-5">
              {rows.map(({ line, product }, index) => (
                <div key={`${line.slug}-${index}`} className="border-t border-ink/10 pt-4 first:border-t-0 first:pt-0">
                  <div className="flex gap-3">
                    <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-lg bg-[#E6E8DF]">
                      <Image src={product.image} alt="" fill sizes="64px" className="object-cover" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium leading-snug">{product.name}</p>
                      <p className="mt-0.5 text-sm text-ink/70">{product.category === "gear" ? "Gear" : product.category}</p>
                      <p className="mt-1 font-mono text-sm font-semibold">{money(product.price)}</p>
                    </div>
                  </div>

                  {product.colors.length > 1 && (
                    <fieldset className="mt-4">
                      <legend className="mb-2 text-sm text-ink/75">
                        Color:{" "}
                        <strong className="font-medium text-ink">{line.color ?? "Choose one"}</strong>
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {product.colors.map((c) => {
                          const selected = line.color === c.name;
                          return (
                            <button
                              key={c.name}
                              type="button"
                              aria-pressed={selected}
                              aria-label={c.name}
                              title={c.name}
                              onClick={() => patch(index, { color: c.name })}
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
                  {product.colors.length === 1 && line.color && (
                    <p className="mt-3 text-sm text-ink/75">
                      Color: <strong className="font-medium text-ink">{line.color}</strong>
                    </p>
                  )}

                  {product.sizes.length > 0 && (
                    <fieldset className="mt-4">
                      <legend className="mb-2 text-sm text-ink/75">
                        Size: <strong className="font-medium text-ink">{line.size ?? "Choose one"}</strong>
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {product.sizes.map((s) => {
                          const selected = line.size === s;
                          return (
                            <button
                              key={s}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => patch(index, { size: s })}
                              className={`min-h-[44px] min-w-[44px] rounded-lg border px-3 text-sm font-medium transition ${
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

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-sm text-ink/75">Quantity</span>
                    <QtyStepper
                      label={product.name}
                      value={line.qty}
                      max={Math.min(MAX_QTY, Math.max(1, product.stock))}
                      onChange={(qty) => patch(index, { qty })}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 border-t border-ink/10 pt-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-ink/75">Line total</span>
                <span className="font-mono text-xl font-semibold" aria-live="polite">
                  {money(total)}
                </span>
              </div>
              <p className="mt-2 min-h-[20px] text-sm font-medium text-red-700" role="status" aria-live="polite">
                {reason}
              </p>
              <div className="mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={cancel}
                  className="min-h-[48px] rounded-full border border-ink/15 px-5 text-sm font-semibold text-ink hover:border-ink/45"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={onConfirm}
                  disabled={!valid}
                  className="min-h-[48px] rounded-full bg-green-950 px-6 text-sm font-semibold text-paper transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Confirm — add to bag
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
