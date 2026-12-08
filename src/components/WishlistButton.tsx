"use client";

import { useWishlist } from "./WishlistProvider";

/** Heart toggle. `overlay` places it on a card image; otherwise it is an inline button. */
export function WishlistButton({ productId, name, overlay = false }: { productId: number; name: string; overlay?: boolean }) {
  const { has, toggle } = useWishlist();
  const on = has(productId);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? `Remove ${name} from wishlist` : `Save ${name} to wishlist`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggle(productId); }}
      className={overlay
        ? "absolute right-1 top-1 flex h-11 w-11 items-center justify-center"
        : "flex h-[52px] w-[52px] items-center justify-center rounded-control border border-gray-300 bg-white hover:bg-tint"}
    >
      <span className={overlay ? "flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm" : ""}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill={on ? "var(--color-navy)" : "none"} stroke="var(--color-navy)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
        </svg>
      </span>
    </button>
  );
}

export function WishlistCount() {
  const { ids, ready } = useWishlist();
  const n = ready ? ids.length : 0;
  return <span className="absolute right-0 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-navy px-1 text-xs font-semibold text-white" aria-hidden="true">{n}</span>;
}