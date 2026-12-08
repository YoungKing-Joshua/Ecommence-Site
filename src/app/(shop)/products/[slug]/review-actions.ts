"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { getCustomer } from "@/lib/customer";

export type ReviewState = { error?: string; ok?: string } | undefined;

export async function submitReviewAction(productId: number, slug: string, _: ReviewState, fd: FormData): Promise<ReviewState> {
  const u = await getCustomer();
  if (!u) return { error: "Log in to write a review." };
  const rating = Number(fd.get("rating"));
  const body = String(fd.get("body") ?? "").trim();
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: "Choose a star rating." };
  if (body.length < 5) return { error: "Write at least a few words." };
  if (body.length > 1500) return { error: "Keep your review under 1500 characters." };
  const p = await prisma.product.findUnique({ where: { id: productId } });
  if (!p) return { error: "Product not found." };
  try {
    await prisma.$transaction(async (tx) => {
      await tx.review.create({ data: { productId, userId: u.id, rating, body } });
      // Fold the new rating into the running average (the seeded starting numbers stay as a baseline).
      const n = p.reviews + 1;
      await tx.product.update({ where: { id: productId }, data: { reviews: n, rating: Math.round(((p.rating * p.reviews + rating) / n) * 10) / 10 } });
    });
  } catch {
    return { error: "You have already reviewed this product." };
  }
  revalidatePath(`/products/${slug}`);
  return { ok: "Thanks for your review!" };
}