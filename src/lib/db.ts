import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SEED_PRODUCTS } from "@/data/products";

const DB_PATH = process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "tradeswift.db");

const SCHEMA = `
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,            -- pesewas (GHS * 100)
  compare_at INTEGER,                -- pesewas
  tag TEXT,
  sizes TEXT NOT NULL DEFAULT '[]',  -- JSON array
  stock INTEGER NOT NULL DEFAULT 0,
  rating REAL NOT NULL DEFAULT 0,
  reviews INTEGER NOT NULL DEFAULT 0,
  image TEXT NOT NULL DEFAULT '',
  image_alt TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ref TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  promo_code TEXT,
  subtotal INTEGER NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  delivery INTEGER NOT NULL,
  total INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  size TEXT,
  qty INTEGER NOT NULL,
  unit_price INTEGER NOT NULL,
  image TEXT NOT NULL DEFAULT ''
);
`;

function seed(db: Database.Database) {
  const count = (db.prepare("SELECT COUNT(*) AS n FROM products").get() as { n: number }).n;
  if (count > 0) return;
  const insert = db.prepare(`
    INSERT INTO products (slug, name, category, description, price, compare_at, tag, sizes, stock, rating, reviews, image, image_alt)
    VALUES (@slug, @name, @category, @description, @price, @compare_at, @tag, @sizes, @stock, @rating, @reviews, @image, @image_alt)
  `);
  const run = db.transaction(() => {
    SEED_PRODUCTS.forEach((p, i) => {
      const file = `/images/products/${p.slug}.jpg`;
      const hasImage = fs.existsSync(path.join(process.cwd(), "public", file));
      insert.run({
        slug: p.slug,
        name: p.name,
        category: p.category,
        description: p.description,
        price: p.price * 100,
        compare_at: p.compareAt ? p.compareAt * 100 : null,
        tag: p.tag ?? null,
        sizes: JSON.stringify(p.sizes ?? []),
        stock: p.stock,
        // Placeholder ratings so the UI has something to show; replace with real reviews later.
        rating: Math.round((4.3 + ((i * 7) % 7) / 10) * 10) / 10,
        reviews: 8 + ((i * 37) % 300),
        image: hasImage ? file : "",
        image_alt: p.name,
      });
    });
  });
  run();
}

const g = globalThis as unknown as { __db?: Database.Database };

export function db(): Database.Database {
  if (!g.__db) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    const d = new Database(DB_PATH);
    d.pragma("journal_mode = WAL");
    d.pragma("foreign_keys = ON");
    d.exec(SCHEMA);
    seed(d);
    g.__db = d;
  }
  return g.__db;
}
