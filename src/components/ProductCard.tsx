import Link from "next/link";
import { badgeFor, discountPct } from "@/lib/badge";
import { categoryName } from "@/lib/categories";
import { formatGHS } from "@/lib/money";
import type { Product } from "@/lib/products";
import { QuickAdd } from "./QuickAdd";
import { WishlistButton } from "./WishlistButton";

export function Rating({ p }: { p: Pick<Product, "rating" | "reviews"> }) {
  return <span className="text-[13px] text-muted">{p.rating.toFixed(1)} rating · {p.reviews} reviews</span>;
}

export function ProductImage({ p, className = "", contain = false }: { p: Pick<Product, "image" | "imageAlt">; className?: string; contain?: boolean }) {
  // eslint-disable-next-line @next/next/no-img-element
  return p.image ? <img src={p.image} alt={p.imageAlt} loading="lazy" className={`block h-full w-full ${contain ? "object-contain" : "object-cover"} ${className}`} /> : <div className="flex h-full w-full items-center justify-center text-sm text-muted">No photo</div>;
}

export function ProductCard({ p, showCategory = false, imageHeight = "h-[150px] sm:h-[220px]" }: { p: Product; showCategory?: boolean; imageHeight?: string }) {
  const badge = badgeFor(p);
  return (
    <div className="card flex flex-col overflow-hidden">
      <Link href={`/products/${p.slug}`} className={`relative block bg-tint ${imageHeight}`} aria-label={p.name}>
        <ProductImage p={p} />
        <WishlistButton productId={p.id} name={p.name} overlay />
        {badge && (
          <span className={`absolute left-2.5 top-2.5 rounded-md px-2.5 py-1 text-xs font-semibold text-white ${badge.tone === "out" ? "bg-gray-800" : badge.tone === "sale" || badge.tone === "new" ? "bg-accent" : "bg-navy"}`}>
            {badge.label}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3 pt-3 sm:px-4 sm:pb-4 sm:pt-3.5">
        {showCategory && <span className="text-xs text-muted">{categoryName(p.category)}</span>}
        <Link href={`/products/${p.slug}`} className="text-[15px] font-semibold">{p.name}</Link>
        <Rating p={p} />
        <div className="mt-auto flex flex-col gap-3 pt-2.5">
          <span className="flex min-h-7 flex-wrap items-baseline gap-x-2">
            <span className="text-lg font-bold text-navy">{formatGHS(p.price)}</span>
            {discountPct(p) > 0 && <span className="text-[13px] text-muted line-through">{formatGHS(p.compareAt!)}</span>}
          </span>
          <QuickAdd p={p} />
        </div>
      </div>
    </div>
  );
}
