import fs from "node:fs";
import path from "node:path";
import type { PrismaClient } from "@/generated/prisma/client";
import { SEED_PRODUCTS } from "@/data/products";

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
  let i = 0;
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
        // Placeholder ratings so the UI has something to show; replace with real reviews later.
        rating: Math.round((4.3 + ((i * 7) % 7) / 10) * 10) / 10,
        reviews: 8 + ((i * 37) % 300),
      },
    });
    i++;
  }
  return SEED_PRODUCTS.length;
}
