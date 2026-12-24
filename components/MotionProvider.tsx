"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { useCart, useUI, useWishlist } from "@/lib/store";

/** Framer Motion respects the OS reduced-motion setting for transform/layout animations. */
export default function MotionProvider({ children }: { children: ReactNode }) {
  // Saved bag and wishlist are read from localStorage only after mount, so the first client render matches the server HTML.
  useEffect(() => {
    void useWishlist.persist.rehydrate();
    void useCart.persist
      .rehydrate()
      .catch(() => undefined)
      .finally(() => useUI.getState().setHydrated());
  }, []);
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
