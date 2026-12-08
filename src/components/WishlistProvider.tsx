"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { mergeWishlistAction, toggleWishlistAction } from "@/app/wishlist-actions";

const KEY = "ts_wishlist";
type Ctx = { ids: number[]; has: (id: number) => boolean; toggle: (id: number) => void; ready: boolean };
const WishlistCtx = createContext<Ctx>({ ids: [], has: () => false, toggle: () => {}, ready: false });
export const useWishlist = () => useContext(WishlistCtx);

const readLocal = (): number[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((n) => Number.isInteger(n)) : []; } catch { return []; }
};

/** `account` is the saved list for a signed-in customer, or null for guests (kept in this browser). */
export function WishlistProvider({ account, children }: { account: number[] | null; children: React.ReactNode }) {
  const [ids, setIds] = useState<number[]>(account ?? []);
  const [ready, setReady] = useState(account !== null);
  const signedIn = account !== null;

  useEffect(() => {
    const local = readLocal();
    if (signedIn) {
      if (local.length) {
        mergeWishlistAction(local).then((all) => { setIds(all); localStorage.removeItem(KEY); });
      }
    } else {
      setIds(local);
      setReady(true);
    }
  }, [signedIn]);

  const toggle = useCallback((id: number) => {
    setIds((cur) => {
      const on = !cur.includes(id);
      const next = on ? [...cur, id] : cur.filter((x) => x !== id);
      if (signedIn) toggleWishlistAction(id, on);
      else localStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, [signedIn]);

  const value = useMemo(() => ({ ids, has: (id: number) => ids.includes(id), toggle, ready }), [ids, toggle, ready]);
  return <WishlistCtx.Provider value={value}>{children}</WishlistCtx.Provider>;
}