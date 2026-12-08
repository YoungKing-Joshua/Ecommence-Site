import { randomBytes } from "node:crypto";
import { db } from "./db";
import { deliveryFor, discountFor, PAYMENT_METHODS } from "./money";

export type CartLineInput = { productId: number; size: string | null; qty: number };

export type CheckoutInput = {
  name: string;
  phone: string;
  address: string;
  paymentMethod: string;
  promoCode?: string;
  lines: CartLineInput[];
};

export type PlaceOrderResult = { ok: true; ref: string } | { ok: false; error: string };

type P = { id: number; name: string; price: number; sizes: string; stock: number; image: string; active: number };

export function placeOrder(input: CheckoutInput): PlaceOrderResult {
  const name = input.name.trim();
  const phone = input.phone.replace(/[\s-]/g, "");
  const address = input.address.trim();
  if (name.length < 2) return { ok: false, error: "Enter your full name." };
  if (!/^\+?\d{9,15}$/.test(phone)) return { ok: false, error: "Enter a valid phone number." };
  if (address.length < 5) return { ok: false, error: "Enter your delivery address." };
  if (!PAYMENT_METHODS.some((m) => m.id === input.paymentMethod)) return { ok: false, error: "Choose a payment method." };
  if (!input.lines.length) return { ok: false, error: "Your cart is empty." };
  if (input.lines.length > 50) return { ok: false, error: "Too many items in one order." };

  const d = db();
  const tx = d.transaction((): PlaceOrderResult => {
    // Merge duplicate lines (same product + size) and re-price from the database.
    const merged = new Map<string, CartLineInput>();
    for (const l of input.lines) {
      if (!Number.isInteger(l.productId) || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 99) {
        return { ok: false, error: "Your cart has an invalid item." };
      }
      const k = `${l.productId}|${l.size ?? ""}`;
      const prev = merged.get(k);
      merged.set(k, prev ? { ...prev, qty: prev.qty + l.qty } : { ...l });
    }

    const items: { p: P; size: string | null; qty: number }[] = [];
    const stockUse = new Map<number, number>();
    for (const l of merged.values()) {
      const p = d.prepare("SELECT id, name, price, sizes, stock, image, active FROM products WHERE id = ?").get(l.productId) as P | undefined;
      if (!p || !p.active) return { ok: false, error: "An item in your cart is no longer available." };
      const sizes = JSON.parse(p.sizes) as string[];
      if (sizes.length && (!l.size || !sizes.includes(l.size))) return { ok: false, error: `Choose a size for ${p.name}.` };
      const used = (stockUse.get(p.id) ?? 0) + l.qty;
      if (used > p.stock) return { ok: false, error: `Only ${p.stock} of ${p.name} left in stock.` };
      stockUse.set(p.id, used);
      items.push({ p, size: sizes.length ? l.size : null, qty: l.qty });
    }

    const subtotal = items.reduce((s, i) => s + i.p.price * i.qty, 0);
    const discount = discountFor(subtotal, input.promoCode);
    const delivery = deliveryFor(subtotal - discount);
    const total = subtotal - discount + delivery;
    const ref = "TS-" + randomBytes(4).toString("hex").toUpperCase();
    const code = discount > 0 ? input.promoCode!.trim().toUpperCase() : null;

    const order = d
      .prepare(
        `INSERT INTO orders (ref, name, phone, address, payment_method, promo_code, subtotal, discount, delivery, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(ref, name, phone, address, input.paymentMethod, code, subtotal, discount, delivery, total);
    const orderId = Number(order.lastInsertRowid);
    const insItem = d.prepare("INSERT INTO order_items (order_id, product_id, name, size, qty, unit_price, image) VALUES (?, ?, ?, ?, ?, ?, ?)");
    const dec = d.prepare("UPDATE products SET stock = stock - ? WHERE id = ?");
    for (const i of items) {
      insItem.run(orderId, i.p.id, i.p.name, i.size, i.qty, i.p.price, i.p.image);
      dec.run(i.qty, i.p.id);
    }
    return { ok: true, ref };
  });
  return tx();
}

export type OrderRow = {
  id: number; ref: string; name: string; phone: string; address: string; payment_method: string;
  promo_code: string | null; subtotal: number; discount: number; delivery: number; total: number;
  status: string; created_at: string;
};
export type OrderItemRow = { id: number; order_id: number; product_id: number; name: string; size: string | null; qty: number; unit_price: number; image: string };

export const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"] as const;

export function getOrderByRef(ref: string) {
  const o = db().prepare("SELECT * FROM orders WHERE ref = ?").get(ref) as OrderRow | undefined;
  if (!o) return null;
  const items = db().prepare("SELECT * FROM order_items WHERE order_id = ?").all(o.id) as OrderItemRow[];
  return { order: o, items };
}

export function listOrders() {
  const orders = db().prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 200").all() as OrderRow[];
  const items = db().prepare("SELECT * FROM order_items WHERE order_id IN (SELECT id FROM orders ORDER BY id DESC LIMIT 200)").all() as OrderItemRow[];
  return orders.map((o) => ({ order: o, items: items.filter((i) => i.order_id === o.id) }));
}

export function setOrderStatus(id: number, status: string) {
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return;
  const d = db();
  d.transaction(() => {
    const o = d.prepare("SELECT status FROM orders WHERE id = ?").get(id) as { status: string } | undefined;
    if (!o || o.status === status) return;
    // Cancelling returns stock; un-cancelling takes it again (if available).
    if (status === "cancelled") {
      for (const i of d.prepare("SELECT product_id, qty FROM order_items WHERE order_id = ?").all(id) as { product_id: number; qty: number }[]) {
        d.prepare("UPDATE products SET stock = stock + ? WHERE id = ?").run(i.qty, i.product_id);
      }
    } else if (o.status === "cancelled") {
      for (const i of d.prepare("SELECT product_id, qty FROM order_items WHERE order_id = ?").all(id) as { product_id: number; qty: number }[]) {
        d.prepare("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?").run(i.qty, i.product_id);
      }
    }
    d.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  })();
}

export function dashboardStats() {
  const d = db();
  const one = <T,>(sql: string) => d.prepare(sql).get() as T;
  return {
    products: one<{ n: number }>("SELECT COUNT(*) n FROM products").n,
    lowStock: one<{ n: number }>("SELECT COUNT(*) n FROM products WHERE stock <= 3 AND active = 1").n,
    orders: one<{ n: number }>("SELECT COUNT(*) n FROM orders").n,
    pending: one<{ n: number }>("SELECT COUNT(*) n FROM orders WHERE status = 'pending'").n,
    revenue: one<{ n: number | null }>("SELECT SUM(total) n FROM orders WHERE status IN ('paid','shipped','delivered')").n ?? 0,
  };
}
