"use client";

import Link from "next/link";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { useCart } from "./CartProvider";

export function toCartItem(p: Product, size: string | null) {
  return { productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image, size, stock: p.stock };
}

/** Card button: adds directly, or sends the shopper to the product page when a size is needed. */
export function QuickAdd({ p }: { p: Product }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const cls = "btn btn-outline min-h-11 px-4 text-sm";
  if (p.stock <= 0) return <span className="text-sm text-muted">Unavailable</span>;
  if (p.sizes.length) return <Link href={`/products/${p.slug}`} className={cls}>Choose size</Link>;
  return (
    <button
      type="button"
      className={cls}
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
