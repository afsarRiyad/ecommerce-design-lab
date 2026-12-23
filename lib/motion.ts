import type { Transition } from "framer-motion";

/** Shared Framer Motion spring values (UI state only). */
export const SPRING_PANEL: Transition = { type: "spring", stiffness: 240, damping: 27 };
export const SPRING_NAV: Transition = { type: "spring", stiffness: 210, damping: 24, mass: 0.9 };
export const SPRING_SOFT: Transition = { type: "spring", stiffness: 300, damping: 30 };
export const SPRING_CARD: Transition = { type: "spring", stiffness: 260, damping: 28 };
