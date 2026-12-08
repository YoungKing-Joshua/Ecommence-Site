"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, endAdminSession, requireAdmin, startAdminSession } from "@/lib/auth";
import { CATEGORIES } from "@/lib/categories";
import { createProduct, deleteProduct, updateProduct, type ProductInput } from "@/lib/products";
import { setOrderStatus } from "@/lib/orders";
import { isValidImageRef, processImage, storeImage, UploadError } from "@/lib/storage";
import { prisma } from "@/lib/db";

export type FormState = { error?: string } | undefined;

// Basic brute-force brake: max 8 failed logins per 10 minutes (per server process).
const fails: number[] = [];
function tooMany() {
  const now = Date.now();
  while (fails.length && now - fails[0] > 10 * 60_000) fails.shift();
  return fails.length >= 8;
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  if (tooMany()) return { error: "Too many attempts. Try again in a few minutes." };
  if (!checkPassword(String(fd.get("password") ?? ""))) {
    fails.push(Date.now());
    return { error: "Wrong password." };
  }
  await startAdminSession();
  redirect("/admin");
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
