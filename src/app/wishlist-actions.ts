"use server";

import { prisma } from "@/lib/db";
import { getCustomer } from "@/lib/customer";

const clean = (ids: unknown) => (Array.isArray(ids) ? ids.map(Number).filter((n) => Number.isInteger(n) && n > 0).slice(0, 100) : []);

/** Add or remove one product for the signed-in customer. Guests keep theirs in the browser. */
export async function toggleWishlistAction(productId: number, on: boolean) {
  const u = await getCustomer();
  if (!u || !Number.isInteger(productId)) return;
  if (on) {
    await prisma.wishlistItem.upsert({ where: { userId_productId: { userId: u.id, productId } }, update: {}, create: { userId: u.id, productId } }).catch(() => {});
  } else {
    await prisma.wishlistItem.deleteMany({ where: { userId: u.id, productId } });
  }
}

/** On login: fold the guest list from this browser into the account, return the combined ids. */
export async function mergeWishlistAction(ids: number[]) {
  const u = await getCustomer();
  if (!u) return [];
  const valid = await prisma.product.findMany({ where: { id: { in: clean(ids) } }, select: { id: true } });
  if (valid.length) await prisma.wishlistItem.createMany({ data: valid.map((p) => ({ userId: u.id, productId: p.id })), skipDuplicates: true });
  return (await prisma.wishlistItem.findMany({ where: { userId: u.id }, select: { productId: true } })).map((w) => w.productId);
}

export async function wishlistProducts(ids: number[]) {
  return prisma.product.findMany({ where: { id: { in: clean(ids) }, active: true }, orderBy: { id: "desc" } });
}