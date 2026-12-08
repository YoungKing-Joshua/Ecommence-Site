"use client";

import { useState } from "react";
import type { Product } from "@/lib/products";
import { useCart } from "./CartProvider";
import { toCartItem } from "./QuickAdd";
import { WishlistButton } from "./WishlistButton";

export function ProductBuyBox({ p, wishlist = false }: { p: Product; wishlist?: boolean }) {
  const { add } = useCart();
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const soldOut = p.stock <= 0;

  function addToCart() {
    if (p.sizes.length && !size) {
      setError("Select a size first");
      return;
    }
    add(toCartItem(p, size), qty);
    setError("");
    setDone(true);
    setTimeout(() => setDone(false), 2000);
  }

  return (
    <div className="flex flex-col gap-[18px]">
      {p.sizes.length > 0 && (
        <div role="group" aria-labelledby="size-label">
          <div id="size-label" className="mb-2 text-sm font-semibold">
            Size: <span className="font-normal text-muted">{size ?? "Select a size"}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {p.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={size === s}
                onClick={() => { setSize(s); setError(""); }}
                className={`h-11 min-w-[52px] rounded-control px-3 text-[15px] font-medium ${size === s ? "border-2 border-navy bg-navy text-white" : "border border-gray-300 bg-white text-ink"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <div className="flex h-[52px] items-center rounded-control border border-gray-300 bg-white">
          <button type="button" aria-label="Decrease quantity" className="h-11 w-11 text-xl" onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
          <span className="min-w-8 text-center font-semibold" aria-live="polite">{qty}</span>
          <button type="button" aria-label="Increase quantity" className="h-11 w-11 text-xl" onClick={() => setQty((q) => Math.min(Math.max(1, p.stock), q + 1))}>+</button>
        </div>
        <button type="button" disabled={soldOut} onClick={addToCart} className="btn btn-primary h-[52px] flex-[1_1_120px] text-base">
          {soldOut ? "Sold out" : done ? "Added to cart" : "Add to cart"}
        </button>
        {wishlist && <WishlistButton productId={p.id} name={p.name} />}
      </div>
      <div className="min-h-5 text-sm text-red-700" role="alert">{error}</div>
    </div>
  );
}
