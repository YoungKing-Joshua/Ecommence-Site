"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, endAdminSession, requireAdmin, setAdminPassword, startAdminSession } from "@/lib/auth";
import { clearFailures, clientIp, lockedFor, recordFailure, waitText } from "@/lib/ratelimit";
import { CATEGORIES } from "@/lib/categories";
import { createProduct, deleteProduct, updateProduct, type ProductInput } from "@/lib/products";
import { setOrderStatus } from "@/lib/orders";
import { isValidImageRef, processImage, storeImage, UploadError } from "@/lib/storage";
import { prisma } from "@/lib/db";

export type FormState = { error?: string; ok?: string } | undefined;

// Failed logins are counted per visitor (IP) and across all visitors, in Postgres so every
// serverless instance agrees. 5 misses from one IP, or 15 overall, locks login for 15 minutes.
const BY_IP = { limit: 5, windowSec: 15 * 60, lockSec: 15 * 60 };
const ALL = { limit: 15, windowSec: 15 * 60, lockSec: 15 * 60 };

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const ip = await clientIp();
  const left = Math.max(await lockedFor(`admin-ip:${ip}`), await lockedFor("admin-all"));
  if (left > 0) return { error: `Too many failed attempts. Login is locked for ${waitText(left)}.` };
  if (!(await checkPassword(String(fd.get("password") ?? "")))) {
    await recordFailure(`admin-ip:${ip}`, BY_IP);
    await recordFailure("admin-all", ALL);
    return { error: "Wrong password." };
  }
  await clearFailures(`admin-ip:${ip}`);
  await startAdminSession();
  redirect("/admin");
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const ip = await clientIp();
  const left = await lockedFor(`admin-pw:${ip}`);
  if (left > 0) return { error: `Too many failed attempts. Try again in ${waitText(left)}.` };
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  if (next !== String(fd.get("confirm") ?? "")) return { error: "The new passwords do not match." };
  if (next.length < 12) return { error: "Use at least 12 characters." };
  if (next.length > 200) return { error: "That password is too long." };
  if (!(await checkPassword(current))) {
    await recordFailure(`admin-pw:${ip}`, BY_IP);
    return { error: "Your current password is wrong." };
  }
  if (next === current) return { error: "Choose a password different from the current one." };
  await clearFailures(`admin-pw:${ip}`);
  await setAdminPassword(next);
  await startAdminSession(); // keep this browser signed in; every other session is signed out
  return { ok: "Password changed. Other devices have been signed out." };
}
export async function logoutAction() {
  await endAdminSession();
  redirect("/admin/login");
}

function parseProduct(fd: FormData): { ok: true; data: ProductInput } | { ok: false; error: string } {
  const name = String(fd.get("name") ?? "").trim();
  const category = String(fd.get("category") ?? "");
  const price = Math.round(Number(fd.get("price")) * 100);
  const cmp = String(fd.get("compareAt") ?? "").trim();
  const compareAt = cmp ? Math.round(Number(cmp) * 100) : null;
  const stock = Number(fd.get("stock"));
  const tag = String(fd.get("tag") ?? "");
  const sizes = String(fd.get("sizes") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  // Photos arrive as a JSON list of image refs; the first one is the main photo.
  let refs: string[] = [];
  try { refs = JSON.parse(String(fd.get("photos") ?? "[]")); } catch { /* handled below */ }
  if (!Array.isArray(refs) || refs.length > 10 || refs.some((r) => typeof r !== "string" || !isValidImageRef(r))) {
    return { ok: false, error: "One of the photos is not valid. Remove it and try again." };
  }

  if (name.length < 2) return { ok: false, error: "Name is required." };
  if (!CATEGORIES.some((c) => c.slug === category)) return { ok: false, error: "Choose a category." };
  if (!Number.isFinite(price) || price <= 0) return { ok: false, error: "Enter a price above 0." };
  if (compareAt !== null && (!Number.isFinite(compareAt) || compareAt <= price)) return { ok: false, error: "Old price must be higher than the price." };
  if (!Number.isInteger(stock) || stock < 0) return { ok: false, error: "Stock must be a whole number, 0 or more." };
  return {
    ok: true,
    data: {
      name, category, price, compareAt, stock, sizes,
      tag: tag === "New" ? tag : null,
      description: String(fd.get("description") ?? "").trim(),
      image: refs[0] ?? "",
      photos: refs.slice(1),
      imageAlt: String(fd.get("imageAlt") ?? "").trim() || name,
      active: fd.get("active") === "on",
    },
  };
}

function refresh() {
  revalidatePath("/", "layout");
}

export async function saveProductAction(id: number | null, _: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const r = parseProduct(fd);
  if (!r.ok) return { error: r.error };
  if (id) await updateProduct(id, r.data);
  else await createProduct(r.data);
  refresh();
  redirect("/admin/products");
}

export async function deleteProductAction(id: number) {
  await requireAdmin();
  await deleteProduct(id);
  refresh();
  redirect("/admin/products");
}

export async function orderStatusAction(id: number, fd: FormData) {
  await requireAdmin();
  await setOrderStatus(id, String(fd.get("status") ?? ""));
  refresh();
}

/** One photo per call (the form uploads them one by one, already shrunk in the browser). */
export async function uploadPhotoAction(fd: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin();
  const file = fd.get("file");
  if (!(file instanceof File)) return { error: "No file received." };
  try {
    return { url: await storeImage(await processImage(file)) };
  } catch (e) {
    if (e instanceof UploadError) return { error: e.message };
    console.error("upload failed", e);
    return { error: "Upload failed. Please try again." };
  }
}

export async function messageHandledAction(id: number, handled: boolean) {
  await requireAdmin();
  await prisma.contactMessage.update({ where: { id }, data: { handled } });
  revalidatePath("/admin/messages");
}
