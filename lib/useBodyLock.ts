"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Shared dismiss hook (brief §8.1): closes on outside pointer press and on Escape.
 * Clicks inside `ref` never close. `ignoreRefs` lists triggers that toggle the
 * surface themselves (so pressing the trigger does not close-then-reopen).
 */
export function useDismiss(
  ref: RefObject<HTMLElement | null>,
  onDismiss: () => void,
  active: boolean,
  ignoreRefs: Array<RefObject<HTMLElement | null>> = []
) {
  const cb = useRef(onDismiss);
  cb.current = onDismiss;
  const ignores = useRef(ignoreRefs);
  ignores.current = ignoreRefs;

  useEffect(() => {
    if (!active) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (!target) return;
      if (ref.current && ref.current.contains(target)) return;
      if (ignores.current.some((r) => r.current && r.current.contains(target))) return;
      cb.current();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        cb.current();
      }
    };
    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [active, ref]);
}

/** Locks page scroll while a modal surface is open. */
export function useBodyLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [locked]);
}

/** Restores focus to a trigger element when a surface closes. */
export function useReturnFocus(open: boolean, target: RefObject<HTMLElement | null> | (() => HTMLElement | null)) {
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !open) {
      const el = typeof target === "function" ? target() : target.current;
      if (el && typeof el.focus === "function") {
        requestAnimationFrame(() => el.focus({ preventScroll: true }));
      }
    }
    wasOpen.current = open;
  }, [open, target]);
}
