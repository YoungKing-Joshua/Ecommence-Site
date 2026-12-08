import fs from "node:fs";
import path from "node:path";
import type { PrismaClient } from "@/generated/prisma/client";
import { SEED_PRODUCTS } from "@/data/products";

// Deterministic pseudo-random in [0,1) from a string, so reseeding gives the same numbers every time.
function unit(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}

/** Placeholder social proof: mostly 4.2 to 4.9 with a tail down to 3.6, and review counts that
 *  scale with how often something is bought (a house gets few reviews, a jar of honey many). */
export function placeholderReviews(slug: string, priceGhs: number) {
  const rating = Math.round((4.9 - 1.3 * unit(slug + "r") ** 2) * 10) / 10;
  const [lo, hi] = priceGhs >= 50000 ? [2, 14] : priceGhs >= 1500 ? [9, 120] : [14, 640];
  const reviews = Math.round(lo + (hi - lo) * unit(slug + "n") ** 1.7);
  return { rating, reviews };
}

/**
 * Upserts the demo catalogue by slug. Existing rows keep their stock and ratings so
 * re-running never undoes sales. `reset` wipes products and orders first.
 */
export async function seedProducts(prisma: PrismaClient, opts: { reset?: boolean } = {}) {
  if (opts.reset) {
    await prisma.orderItem.deleteMany();
    await prisma.order.deleteMany();
    await prisma.product.deleteMany();
  }
  for (const p of SEED_PRODUCTS) {
    const file = `/images/products/${p.slug}.jpg`;
    const image = fs.existsSync(path.join(process.cwd(), "public", file)) ? file : "";
    const fields = {
      name: p.name,
      category: p.category,
      description: p.description,
      price: p.price * 100,
      compareAt: p.compareAt ? p.compareAt * 100 : null,
      tag: p.tag ?? null,
      sizes: p.sizes ?? [],
      image,
      imageAlt: p.name,
    };
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: fields,
      create: {
        slug: p.slug,
        ...fields,
        stock: p.stock,
        // Placeholders so the UI has something to show; replace with real reviews later.
        ...placeholderReviews(p.slug, p.price),
      },
    });
  }
  return SEED_PRODUCTS.length;
}
