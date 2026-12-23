"use client";

import { create } from "zustand";

export type Theme = "light" | "dark";
export const THEME_KEY = "apexfit-theme";

interface ThemeState {
  theme: Theme;
  setTheme: (t: Theme) => void;
  toggle: () => void;
  /** Read the class the inline head script already put on <html>. */
  sync: () => void;
}

function apply(t: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", t === "dark");
  root.style.colorScheme = t;
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch {
    /* storage blocked: the class still applies for this visit */
  }
}

export const useTheme = create<ThemeState>((set, get) => ({
  theme: "light",
  setTheme: (t) => {
    apply(t);
    set({ theme: t });
  },
  toggle: () => get().setTheme(get().theme === "dark" ? "light" : "dark"),
  sync: () => {
    const dark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
    set({ theme: dark ? "dark" : "light" });
  },
}));
