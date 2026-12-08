import type { Product } from "@/generated/prisma/client";

export type Badge = { label: string; tone: "sale" | "new" | "out" };

/** Percentage off when the product has an old price above its current price. */
export const discountPct = (p: Pick<Product, "price" | "compareAt">) =>
  p.compareAt && p.compareAt > p.price ? Math.round((1 - p.price / p.compareAt) * 100) : 0;

/**
 * One badge per product card, same rule everywhere:
 * Sold out, else "Save N%" when discounted, else "New", else nothing.
 */
export function badgeFor(p: Pick<Product, "price" | "compareAt" | "stock" | "tag">): Badge | null {
  if (p.stock <= 0) return { label: "Sold out", tone: "out" };
  const pct = discountPct(p);
  if (pct > 0) return { label: `Save ${pct}%`, tone: "sale" };
  if (p.tag === "New") return { label: "New", tone: "new" };
  return null;
}