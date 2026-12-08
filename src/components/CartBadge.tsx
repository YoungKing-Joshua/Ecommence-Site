"use client";

import Link from "next/link";
import { useCart } from "./CartProvider";

export function CartBadge() {
  const { count, ready } = useCart();
  const n = ready ? count : 0;
  return (
    <Link href="/cart" aria-label={`Cart, ${n} item${n === 1 ? "" : "s"}`} className="relative flex h-11 w-11 items-center justify-center">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 7h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7L5 7z" /><path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      <span className="absolute right-0 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-xs font-semibold text-white">{n}</span>
    </Link>
  );
}
