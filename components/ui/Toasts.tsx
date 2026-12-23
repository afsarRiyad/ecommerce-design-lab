"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { SPRING_SOFT } from "@/lib/motion";
import { useUI } from "@/lib/store";

export default function Toasts() {
  const toasts = useUI((s) => s.toasts);
  const dismissToast = useUI((s) => s.dismissToast);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-5 z-[95] flex flex-col items-center gap-2 px-4"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={SPRING_SOFT}
            className={`pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm shadow-[0_18px_40px_-16px_rgba(4,18,11,0.7)] ${
              t.tone === "error"
                ? "border-red-300/60 bg-green-950 text-paper"
                : "border-lime/40 bg-green-950 text-paper"
            }`}
          >
            <span
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                t.tone === "error" ? "bg-red-300 text-green-950" : "bg-lime text-green-950"
              }`}
              aria-hidden
            >
              {t.tone === "error" ? <X className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
            </span>
            <span className="min-w-0 flex-1">{t.message}</span>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action?.run();
                  dismissToast(t.id);
                }}
                className="shrink-0 rounded-md px-2 py-1.5 font-semibold text-lime underline underline-offset-2 hover:text-paper"
              >
                {t.action.label}
              </button>
            )}
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(t.id)}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-paper/80 hover:bg-paper/10 hover:text-paper"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
