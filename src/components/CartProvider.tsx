"use client";

import { CartDrawer } from "./CartDrawer";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartItem = {
  productId: number;
  slug: string;
  name: string;
  price: number; // pesewas, for display only. The server re-prices at checkout.
  image: string;
  size: string | null;
  qty: number;
  stock: number;
};

type CartCtx = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (productId: number, size: string | null, qty: number) => void;
  remove: (productId: number, size: string | null) => void;
  clear: () => void;
  sync: (fresh: { productId: number; price: number; stock: number; available: boolean }[]) => void;
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "tradeswift.cart.v1";
const same = (a: CartItem, id: number, size: string | null) => a.productId === id && a.size === size;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      /* corrupt storage: start empty */
    }
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY) setItems(e.newValue ? (JSON.parse(e.newValue) as CartItem[]) : []);
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(items));
  }, [items, ready]);

  const add = useCallback<CartCtx["add"]>((item, qty = 1) => {
    setItems((cur) => {
      const hit = cur.find((c) => same(c, item.productId, item.size));
      if (hit) {
        return cur.map((c) => (c === hit ? { ...c, ...item, qty: Math.min(item.stock, c.qty + qty) } : c));
      }
      return [...cur, { ...item, qty: Math.min(item.stock, qty) }];
    });
    setDrawerOpen(true); // any Add to cart shows the cart
  }, []);

  const setQty = useCallback<CartCtx["setQty"]>((id, size, qty) => {
    setItems((cur) => cur.map((c) => (same(c, id, size) ? { ...c, qty: Math.max(1, Math.min(c.stock, qty)) } : c)));
  }, []);

  const remove = useCallback<CartCtx["remove"]>((id, size) => {
    setItems((cur) => cur.filter((c) => !same(c, id, size)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  /** Apply current server prices/stock; drop products that are gone or sold out. */
  const sync = useCallback<CartCtx["sync"]>((fresh) => {
    setItems((cur) =>
      cur.flatMap((c) => {
        const f = fresh.find((x) => x.productId === c.productId);
        if (!f || !f.available) return [];
        return [{ ...c, price: f.price, stock: f.stock, qty: Math.min(c.qty, f.stock) }];
      }),
    );
  }, []);

  const value = useMemo<CartCtx>(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
      add,
      setQty,
      remove,
      clear,
      sync,
      drawerOpen,
      openDrawer,
      closeDrawer,
    }),
    [items, ready, add, setQty, remove, clear, sync, drawerOpen, openDrawer, closeDrawer],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <CartDrawer />
    </Ctx.Provider>
  );
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be used inside CartProvider");
  return c;
}

