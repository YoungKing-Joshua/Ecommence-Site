import type { MetadataRoute } from "next";
import { CATEGORIES } from "@/lib/categories";
import { prisma } from "@/lib/db";
import { siteUrl } from "@/lib/email";

export const dynamic = "force-dynamic"; // product list comes from the database

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const products = await prisma.product.findMany({ where: { active: true }, select: { slug: true, createdAt: true } });
  const pages = ["", "/products", "/about", "/contact", "/delivery-and-returns", "/track"];
  return [
    ...pages.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...CATEGORIES.map((c) => ({ url: `${base}/products?category=${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((p) => ({ url: `${base}/products/${p.slug}`, lastModified: p.createdAt, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}