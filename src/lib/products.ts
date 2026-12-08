import type { Prisma, Product } from "@/generated/prisma/client";
import { prisma } from "./db";
import { LOW_STOCK } from "./stock";

export type { Product };

export type Sort = "featured" | "price-asc" | "price-desc" | "rating" | "new";

export type Filters = {
  q?: string;
  categories?: string[];
  min?: number; // pesewas
  max?: number; // pesewas
  minRating?: number;
  tag?: string;
  sort?: Sort;
  page?: number;
  pageSize?: number;
};

export const PAGE_SIZE = 12;

const ORDER: Record<Sort, Prisma.ProductOrderByWithRelationInput[]> = {
  featured: [{ id: "asc" }],
  new: [{ id: "desc" }],
  "price-asc": [{ price: "asc" }, { id: "asc" }],
  "price-desc": [{ price: "desc" }, { id: "asc" }],
  rating: [{ rating: "desc" }, { reviews: "desc" }, { id: "asc" }],
};

export async function listProducts(f: Filters) {
  const q = f.q?.trim();
  const where: Prisma.ProductWhereInput = {
    active: true,
    ...(q ? { OR: [{ name: { contains: q, mode: "insensitive" } }, { description: { contains: q, mode: "insensitive" } }] } : {}),
    ...(f.categories?.length ? { category: { in: f.categories } } : {}),
    ...(f.min != null || f.max != null ? { price: { ...(f.min != null ? { gte: f.min } : {}), ...(f.max != null ? { lte: f.max } : {}) } } : {}),
    ...(f.minRating ? { rating: { gte: f.minRating } } : {}),
    // "Deal" is derived from having an old price; "New" is a stored tag.
    ...(f.tag === "Deal" ? { compareAt: { not: null } } : f.tag ? { tag: f.tag } : {}),
  };
  const size = f.pageSize ?? PAGE_SIZE;
  const page = Math.max(1, f.page ?? 1);
  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({ where, orderBy: ORDER[f.sort ?? "featured"], take: size, skip: (page - 1) * size }),
  ]);
  return { items, total, page, pages: Math.max(1, Math.ceil(total / size)) };
}

export const getProductBySlug = (slug: string) =>
  prisma.product.findFirst({ where: { slug, active: true }, include: { photos: { orderBy: [{ position: "asc" }, { id: "asc" }] } } });

/** Main photo first, then the gallery extras. */
export const galleryOf = (p: { image: string; imageAlt: string; name: string; photos?: { url: string; alt: string }[] }) => [
  ...(p.image ? [{ url: p.image, alt: p.imageAlt || p.name }] : []),
  ...(p.photos ?? []).map((x) => ({ url: x.url, alt: x.alt || p.name })),
];

export const getProductById = (id: number) => prisma.product.findUnique({ where: { id } });

export const relatedProducts = (p: Product, limit = 4) =>
  prisma.product.findMany({
    where: { active: true, category: p.category, id: { not: p.id } },
    orderBy: [{ rating: "desc" }, { id: "asc" }],
    take: limit,
  });

export const trendingProducts = (limit = 6) =>
  prisma.product.findMany({ where: { active: true, stock: { gt: 0 } }, orderBy: [{ reviews: "desc" }, { id: "asc" }], take: limit });

export async function categoryImage(slug: string) {
  const r = await prisma.product.findFirst({
    where: { category: slug, active: true, NOT: { image: "" } },
    orderBy: [{ reviews: "desc" }, { id: "asc" }],
    select: { image: true },
  });
  return r?.image ?? "";
}

// ---- admin ----
export type AdminProductFilter = { q?: string; category?: string; stock?: "low" | "out"; visibility?: "visible" | "hidden" };

export const adminListProducts = (f: AdminProductFilter = {}) =>
  prisma.product.findMany({
    where: {
      ...(f.q ? { name: { contains: f.q, mode: "insensitive" } } : {}),
      ...(f.category ? { category: f.category } : {}),
      ...(f.stock === "out" ? { stock: { lte: 0 } } : f.stock === "low" ? { stock: { gt: 0, lte: LOW_STOCK } } : {}),
      ...(f.visibility ? { active: f.visibility === "visible" } : {}),
    },
    orderBy: { id: "desc" },
  });

export const getAdminProduct = (id: number) => prisma.product.findUnique({ where: { id }, include: { photos: { orderBy: [{ position: "asc" }, { id: "asc" }] } } });

export type ProductInput = {
  name: string; category: string; description: string; price: number; compareAt: number | null;
  tag: string | null; sizes: string[]; stock: number; image: string; imageAlt: string; active: boolean;
  /** Extra gallery photos (image URLs); `image` is the main one. */
  photos: string[];
};

const photoRows = (p: ProductInput) => p.photos.map((url, position) => ({ url, alt: p.imageAlt, position }));

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";

async function uniqueSlug(base: string) {
  let slug = base, i = 2;
  while (await prisma.product.findUnique({ where: { slug }, select: { id: true } })) slug = `${base}-${i++}`;
  return slug;
}

export async function createProduct(p: ProductInput) {
  const { photos: _photos, ...data } = p;
  const created = await prisma.product.create({ data: { ...data, slug: await uniqueSlug(slugify(p.name)), photos: { create: photoRows(p) } } });
  return created.id;
}

export function updateProduct(id: number, p: ProductInput) {
  const { photos: _photos, ...data } = p;
  return prisma.$transaction([
    prisma.productPhoto.deleteMany({ where: { productId: id } }),
    prisma.product.update({ where: { id }, data: { ...data, photos: { create: photoRows(p) } } }),
  ]);
}

// Order history keeps its own copy of name and price, so deleting is safe.
export const deleteProduct = (id: number) => prisma.product.delete({ where: { id } });

/** Newest products tagged "New" (skipping `excludeIds`, e.g. what Trending now already shows); topped up with the newest others so the row is never short. */
export async function newArrivals(limit = 8, excludeIds: number[] = []) {
  const base = { active: true, stock: { gt: 0 }, id: { notIn: excludeIds } };
  const tagged = await prisma.product.findMany({ where: { ...base, tag: "New" }, orderBy: { id: "desc" }, take: limit });
  if (tagged.length >= limit) return tagged;
  const rest = await prisma.product.findMany({
    where: { ...base, id: { notIn: [...excludeIds, ...tagged.map((p) => p.id)] } },
    orderBy: { id: "desc" },
    take: limit - tagged.length,
  });
  return [...tagged, ...rest];
}
