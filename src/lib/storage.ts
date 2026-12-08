import fs from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // Vercel functions accept ~4.5 MB bodies
export const ALLOWED = ["jpeg", "png", "webp"] as const;

export class UploadError extends Error {}

/**
 * Validates by reading the file itself (not the extension or declared type), then strips metadata,
 * fixes rotation, shrinks anything wider than 1600px and re-encodes as WebP.
 */
export async function processImage(file: File) {
  if (file.size === 0) throw new UploadError("The file is empty.");
  if (file.size > MAX_UPLOAD_BYTES) throw new UploadError("Each photo must be under 4 MB.");
  const input = Buffer.from(await file.arrayBuffer());
  let format: string | undefined;
  try {
    format = (await sharp(input).metadata()).format;
  } catch {
    throw new UploadError("That file is not a valid image.");
  }
  if (!format || !(ALLOWED as readonly string[]).includes(format)) throw new UploadError("Only JPG, PNG or WebP photos are allowed.");
  return sharp(input).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
}

/** Stores in Vercel Blob when BLOB_READ_WRITE_TOKEN is set; in local dev falls back to /public/uploads. */
export async function storeImage(buf: Buffer): Promise<string> {
  const name = `${Date.now()}-${randomBytes(4).toString("hex")}.webp`;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const { put } = await import("@vercel/blob");
    const b = await put(`products/${name}`, buf, { access: "public", contentType: "image/webp", addRandomSuffix: false });
    return b.url;
  }
  if (process.env.NODE_ENV === "production") throw new UploadError("Photo storage is not configured. Add a Vercel Blob store (BLOB_READ_WRITE_TOKEN).");
  const dir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buf);
  return `/uploads/${name}`;
}

/** Image references we accept on a product: our own paths, or an https link (kept for older products). */
export const isValidImageRef = (s: string) => /^(\/[\w\-./]+|https:\/\/[^\s]+)$/.test(s);