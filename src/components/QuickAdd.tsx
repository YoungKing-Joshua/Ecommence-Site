"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { useCart } from "./CartProvider";

export function toCartItem(p: Product, size: string | null) {
  return { productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, size, stock: p.stock };
}

// Every card uses this one button style so the grid reads evenly.
const BTN = "btn btn-outline min-h-11 w-full px-4 text-sm";

/** Card button. Same style and position on every card; only the label and action change. */
export function QuickAdd({ p }: { p: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  if (p.stock <= 0) {
    return <button type="button" disabled className={BTN}>Sold out</button>;
  }
  // Sized products need a choice first, so the button goes to the product page.
  if (p.sizes.length) return <Link href={`/products/${p.slug}`} className={BTN}>Select size</Link>;
  return (
    <button
      type="button"
      className={BTN}
      onClick={() => {
        add(toCartItem(p, null));
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
      }}
      aria-live="polite"
    >
      {added ? "Added" : "Add to cart"}
    </button>
  );
}