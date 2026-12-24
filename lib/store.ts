"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { getProduct } from "@/data/products";

export interface CartItem {
  key: string;
  slug: string;
  color?: string;
  size?: string;
  qty: number;
}

export interface ConfirmLine {
  slug: string;
  color?: string;
  size?: string;
  qty?: number;
}

export interface ToastItem {
  id: number;
  message: string;
  tone?: "default" | "error";
  action?: { label: string; run: () => void };
}

export const MAX_QTY = 10;

function lineKey(slug: string, color?: string, size?: string) {
  return [slug, color ?? "-", size ?? "-"].join("|");
}

/** Price always comes from the local catalog, never from stored data. */
export function lineUnitPrice(item: { slug: string }): number {
  return getProduct(item.slug)?.price ?? 0;
}

export function cartCount(items: CartItem[]): number {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function cartSubtotal(items: CartItem[]): number {
  return items.reduce((n, i) => n + lineUnitPrice(i) * i.qty, 0);
}

interface CartState {
  items: CartItem[];
  addLines: (lines: ConfirmLine[]) => { previous: CartItem[]; added: CartItem[] };
  setItems: (items: CartItem[]) => void;
  setQty: (key: string, qty: number) => void;
  removeItem: (key: string) => CartItem | null;
  clear: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addLines: (lines) => {
        const previous = get().items;
        const next = previous.map((i) => ({ ...i }));
        const added: CartItem[] = [];
        for (const line of lines) {
          const product = getProduct(line.slug);
          if (!product) continue;
          const color = line.color ?? (product.colors.length === 1 ? product.colors[0].name : undefined);
          const size = line.size;
          const reqQty = Math.max(1, Math.min(MAX_QTY, line.qty ?? 1));
          const key = lineKey(line.slug, color, size);
          const existing = next.find((i) => i.key === key);
          if (existing) {
            existing.qty = Math.min(MAX_QTY, existing.qty + reqQty);
            added.push({ ...existing, qty: reqQty });
          } else {
            const item: CartItem = { key, slug: line.slug, color, size, qty: reqQty };
            next.push(item);
            added.push(item);
          }
        }
        set({ items: next });
        return { previous, added };
      },
      setItems: (items) => set({ items }),
      setQty: (key, qty) =>
        set({
          items: get().items.map((i) =>
            i.key === key ? { ...i, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : i
          ),
        }),
      removeItem: (key) => {
        const found = get().items.find((i) => i.key === key) ?? null;
        set({ items: get().items.filter((i) => i.key !== key) });
        return found;
      },
      clear: () => set({ items: [] }),
    }),
    {
      name: "apexfit-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      // Read localStorage only after mount so the first client render matches the server HTML
      // (otherwise a returning visitor with a saved bag gets a hydration mismatch).
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
    }
  )
);

/** Saved products, kept in localStorage. Hydration is skipped and triggered after mount (see MotionProvider). */
interface WishlistState {
  items: string[];
  toggle: (slug: string) => void;
  remove: (slug: string) => void;
  clear: () => void;
}

export const useWishlist = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (slug) =>
        set({
          items: get().items.includes(slug) ? get().items.filter((s) => s !== slug) : [...get().items, slug],
        }),
      remove: (slug) => set({ items: get().items.filter((s) => s !== slug) }),
      clear: () => set({ items: [] }),
    }),
    {
      name: "apexfit-wishlist",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s) => ({ items: s.items }),
    }
  )
);

interface UIState {
  /** True once the persisted bag has been read from localStorage on the client. */
  hydrated: boolean;
  setHydrated: () => void;
  cartOpen: boolean;
  aiOpen: boolean;
  menuOpen: boolean;
  searchOpen: boolean;
  confirm: { lines: ConfirmLine[]; title?: string } | null;
  quickView: string | null;
  toasts: ToastItem[];
  island: { id: number; text: string } | null;
  bump: number;
  flyImage: string | null;
  openCart: () => void;
  closeCart: () => void;
  openAI: () => void;
  closeAI: () => void;
  setMenu: (open: boolean) => void;
  setSearch: (open: boolean) => void;
  askConfirm: (lines: ConfirmLine[], title?: string) => void;
  closeConfirm: () => void;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  pushToast: (toast: Omit<ToastItem, "id">) => number;
  dismissToast: (id: number) => void;
  setIsland: (text: string) => void;
  triggerBump: () => void;
}

let toastId = 0;
let islandId = 0;
const toastTimers = new Map<number, ReturnType<typeof setTimeout>>();

export const useUI = create<UIState>()((set, get) => ({
  hydrated: false,
  setHydrated: () => set({ hydrated: true }),
  cartOpen: false,
  aiOpen: false,
  menuOpen: false,
  searchOpen: false,
  confirm: null,
  quickView: null,
  toasts: [],
  island: null,
  bump: 0,
  flyImage: null,
  openCart: () => set({ cartOpen: true, menuOpen: false, searchOpen: false }),
  closeCart: () => set({ cartOpen: false }),
  openAI: () => set({ aiOpen: true, menuOpen: false, searchOpen: false }),
  closeAI: () => set({ aiOpen: false }),
  setMenu: (open) => set({ menuOpen: open, searchOpen: open ? false : get().searchOpen }),
  setSearch: (open) => set({ searchOpen: open, menuOpen: open ? false : get().menuOpen }),
  askConfirm: (lines, title) => set({ confirm: { lines, title }, menuOpen: false, searchOpen: false }),
  closeConfirm: () => set({ confirm: null }),
  openQuickView: (slug) => set({ quickView: slug, menuOpen: false, searchOpen: false }),
  closeQuickView: () => set({ quickView: null }),
  pushToast: (toast) => {
    const id = ++toastId;
    set({ toasts: [...get().toasts.slice(-2), { ...toast, id }] });
    const timer = setTimeout(() => {
      toastTimers.delete(id);
      get().dismissToast(id);
    }, toast.action ? 6000 : 4200);
    toastTimers.set(id, timer);
    return id;
  },
  dismissToast: (id) => {
    const timer = toastTimers.get(id);
    if (timer) {
      clearTimeout(timer);
      toastTimers.delete(id);
    }
    set({ toasts: get().toasts.filter((t) => t.id !== id) });
  },
  setIsland: (text) => set({ island: { id: ++islandId, text } }),
  triggerBump: () => set({ bump: get().bump + 1 }),
}));
