"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { wishlistProducts } from "@/app/wishlist-actions";
import { ProductCard } from "@/components/ProductCard";
import { useWishlist } from "@/components/WishlistProvider";
import type { Product } from "@/lib/products";

export function WishlistView() {
  const { ids, ready } = useWishlist();
  const [items, setItems] = useState<Product[] | null>(null);
  const key = ids.join(",");

  useEffect(() => {
    if (!ready) return;
    if (!ids.length) { setItems([]); return; }
    wishlistProducts(ids).then(setItems);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);

  if (!ready || items === null) return <p className="text-muted" aria-live="polite">Loading…</p>;
  if (!items.length) return <div className="card p-10 text-center"><p className="mb-5 text-lg">Nothing saved yet.</p><Link href="/products" className="btn btn-navy hover:text-white">Browse products</Link></div>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {items.filter((p) => ids.includes(p.id)).map((p) => <ProductCard key={p.id} p={p} showCategory />)}
    </div>
  );
}