"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/config";
import { getProduct } from "@/lib/products";

export type CartLine = { key: string; productId: string; color: string; size: string; qty: number };

type Totals = { subtotal: number; shipping: number; total: number; count: number };

type CartCtx = {
  lines: CartLine[];
  totals: Totals;
  add: (productId: string, color: string, size: string, qty: number) => void;
  changeQty: (key: string, delta: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const STORAGE_KEY = "bloom-cart-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        setLines(parsed.filter((l) => getProduct(l.productId)));
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, loaded]);

  const add = useCallback((productId: string, color: string, size: string, qty: number) => {
    const key = [productId, color, size].join("|");
    setLines((prev) => {
      const ex = prev.find((l) => l.key === key);
      if (ex) return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + qty) } : l));
      return [...prev, { key, productId, color, size, qty }];
    });
  }, []);

  const changeQty = useCallback((key: string, delta: number) => {
    setLines((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + delta) } : l))
        .filter((l) => l.qty >= 1),
    );
  }, []);

  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const totals = useMemo<Totals>(() => {
    const subtotal = lines.reduce((a, l) => a + (getProduct(l.productId)?.price ?? 0) * l.qty, 0);
    const shipping = subtotal === 0 ? 0 : subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
    return { subtotal, shipping, total: subtotal + shipping, count: lines.reduce((a, l) => a + l.qty, 0) };
  }, [lines]);

  const value = useMemo(() => ({ lines, totals, add, changeQty, remove, clear }), [lines, totals, add, changeQty, remove, clear]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}
