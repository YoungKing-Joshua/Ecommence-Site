import { db } from "./db";

export type Product = {
  id: number;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  compareAt: number | null;
  tag: string | null;
  sizes: string[];
  stock: number;
  rating: number;
  reviews: number;
  image: string;
  imageAlt: string;
  active: boolean;
};

type Row = {
  id: number; slug: string; name: string; category: string; description: string;
  price: number; compare_at: number | null; tag: string | null; sizes: string;
  stock: number; rating: number; reviews: number; image: string; image_alt: string; active: number;
};

const map = (r: Row): Product => ({
  id: r.id, slug: r.slug, name: r.name, category: r.category, description: r.description,
  price: r.price, compareAt: r.compare_at, tag: r.tag, sizes: JSON.parse(r.sizes) as string[],
  stock: r.stock, rating: r.rating, reviews: r.reviews, image: r.image, imageAlt: r.image_alt || r.name,
  active: !!r.active,
});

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

export function listProducts(f: Filters) {
  const where: string[] = ["active = 1"];
  const args: (string | number)[] = [];
  if (f.q?.trim()) {
    where.push("(name LIKE ? OR description LIKE ?)");
    const like = `%${f.q.trim().replace(/[%_]/g, "")}%`;
    args.push(like, like);
  }
  if (f.categories?.length) {
    where.push(`category IN (${f.categories.map(() => "?").join(",")})`);
    args.push(...f.categories);
  }
  if (f.min != null) { where.push("price >= ?"); args.push(f.min); }
  if (f.max != null) { where.push("price <= ?"); args.push(f.max); }
  if (f.tag) { where.push("tag = ?"); args.push(f.tag); }
  if (f.minRating) { where.push("rating >= ?"); args.push(f.minRating); }
  const order = {
    featured: "id ASC",
    "price-asc": "price ASC",
    "price-desc": "price DESC",
    rating: "rating DESC, reviews DESC",
    new: "id DESC",
  }[f.sort ?? "featured"];
  const size = f.pageSize ?? PAGE_SIZE;
  const page = Math.max(1, f.page ?? 1);
  const clause = where.join(" AND ");
  const total = (db().prepare(`SELECT COUNT(*) AS n FROM products WHERE ${clause}`).get(...args) as { n: number }).n;
  const rows = db()
    .prepare(`SELECT * FROM products WHERE ${clause} ORDER BY ${order} LIMIT ? OFFSET ?`)
    .all(...args, size, (page - 1) * size) as Row[];
  return { items: rows.map(map), total, page, pages: Math.max(1, Math.ceil(total / size)) };
}

export function getProductBySlug(slug: string) {
  const r = db().prepare("SELECT * FROM products WHERE slug = ? AND active = 1").get(slug) as Row | undefined;
  return r ? map(r) : null;
}

export function getProductById(id: number) {
  const r = db().prepare("SELECT * FROM products WHERE id = ?").get(id) as Row | undefined;
  return r ? map(r) : null;
}

export function relatedProducts(p: Product, limit = 4) {
  const rows = db()
    .prepare("SELECT * FROM products WHERE active = 1 AND category = ? AND id != ? ORDER BY rating DESC LIMIT ?")
    .all(p.category, p.id, limit) as Row[];
  return rows.map(map);
}

export function trendingProducts(limit = 6) {
  const rows = db()
    .prepare("SELECT * FROM products WHERE active = 1 AND stock > 0 ORDER BY reviews DESC LIMIT ?")
    .all(limit) as Row[];
  return rows.map(map);
}

export function categoryImage(slug: string) {
  const r = db()
    .prepare("SELECT image FROM products WHERE category = ? AND active = 1 AND image != '' ORDER BY reviews DESC LIMIT 1")
    .get(slug) as { image: string } | undefined;
  return r?.image ?? "";
}

export function categoryCounts() {
  const rows = db().prepare("SELECT category, COUNT(*) AS n FROM products WHERE active = 1 GROUP BY category").all() as { category: string; n: number }[];
  return Object.fromEntries(rows.map((r) => [r.category, r.n])) as Record<string, number>;
}

// ---- admin ----
export function adminListProducts() {
  return (db().prepare("SELECT * FROM products ORDER BY id DESC").all() as Row[]).map(map);
}

export type ProductInput = {
  name: string; category: string; description: string; price: number; compareAt: number | null;
  tag: string | null; sizes: string[]; stock: number; image: string; imageAlt: string; active: boolean;
};

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "product";

function uniqueSlug(base: string, ignoreId?: number) {
  let slug = base, i = 2;
  while (true) {
    const hit = db().prepare("SELECT id FROM products WHERE slug = ?").get(slug) as { id: number } | undefined;
    if (!hit || hit.id === ignoreId) return slug;
    slug = `${base}-${i++}`;
  }
}

export function createProduct(p: ProductInput) {
  const slug = uniqueSlug(slugify(p.name));
  const info = db().prepare(`
    INSERT INTO products (slug, name, category, description, price, compare_at, tag, sizes, stock, image, image_alt, active)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(slug, p.name, p.category, p.description, p.price, p.compareAt, p.tag, JSON.stringify(p.sizes), p.stock, p.image, p.imageAlt, p.active ? 1 : 0);
  return Number(info.lastInsertRowid);
}

export function updateProduct(id: number, p: ProductInput) {
  db().prepare(`
    UPDATE products SET name=?, category=?, description=?, price=?, compare_at=?, tag=?, sizes=?, stock=?, image=?, image_alt=?, active=? WHERE id=?
  `).run(p.name, p.category, p.description, p.price, p.compareAt, p.tag, JSON.stringify(p.sizes), p.stock, p.image, p.imageAlt, p.active ? 1 : 0, id);
}

export function deleteProduct(id: number) {
  // Order history keeps its own copy of name/price, so deleting is safe.
  db().prepare("DELETE FROM products WHERE id = ?").run(id);
}

