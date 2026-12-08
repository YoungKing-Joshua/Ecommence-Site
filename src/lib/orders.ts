import { randomBytes } from "node:crypto";
import type { Order, OrderItem } from "@/generated/prisma/client";
import { prisma } from "./db";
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

// Columns are 32-bit integers (pesewas); stay well inside that.
const MAX_ORDER_TOTAL = 1_500_000_000;

class OrderError extends Error {}

export async function placeOrder(input: CheckoutInput): Promise<PlaceOrderResult> {
  const name = input.name.trim();
  const phone = input.phone.replace(/[\s-]/g, "");
  const address = input.address.trim();
  if (name.length < 2) return { ok: false, error: "Enter your full name." };
  if (!/^\+?\d{9,15}$/.test(phone)) return { ok: false, error: "Enter a valid phone number." };
  if (address.length < 5) return { ok: false, error: "Enter your delivery address." };
  if (!PAYMENT_METHODS.some((m) => m.id === input.paymentMethod)) return { ok: false, error: "Choose a payment method." };
  if (!input.lines.length) return { ok: false, error: "Your cart is empty." };
  if (input.lines.length > 50) return { ok: false, error: "Too many items in one order." };

  // Merge duplicate lines (same product + size).
  const merged = new Map<string, CartLineInput>();
  for (const l of input.lines) {
    if (!Number.isInteger(l.productId) || !Number.isInteger(l.qty) || l.qty < 1 || l.qty > 99) {
      return { ok: false, error: "Your cart has an invalid item." };
    }
    const k = `${l.productId}|${l.size ?? ""}`;
    const prev = merged.get(k);
    merged.set(k, prev ? { ...prev, qty: prev.qty + l.qty } : { ...l });
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const products = await tx.product.findMany({ where: { id: { in: [...new Set([...merged.values()].map((l) => l.productId))] } } });
      const byId = new Map(products.map((p) => [p.id, p]));

      const items: { productId: number; name: string; image: string; price: number; size: string | null; qty: number }[] = [];
      const stockUse = new Map<number, number>();
      for (const l of merged.values()) {
        const p = byId.get(l.productId);
        if (!p || !p.active) throw new OrderError("An item in your cart is no longer available.");
        if (p.sizes.length && (!l.size || !p.sizes.includes(l.size))) throw new OrderError(`Choose a size for ${p.name}.`);
        const used = (stockUse.get(p.id) ?? 0) + l.qty;
        if (used > p.stock) throw new OrderError(`Only ${p.stock} of ${p.name} left in stock.`);
        stockUse.set(p.id, used);
        items.push({ productId: p.id, name: p.name, image: p.image, price: p.price, size: p.sizes.length ? l.size : null, qty: l.qty });
      }

      const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const discount = discountFor(subtotal, input.promoCode);
      const delivery = deliveryFor(subtotal - discount);
      const total = subtotal - discount + delivery;
      if (total > MAX_ORDER_TOTAL) throw new OrderError("This order is too large to place online. Please contact us.");

      // Atomic decrement: the WHERE guard stops two concurrent orders overselling the last unit.
      for (const [productId, qty] of stockUse) {
        const r = await tx.product.updateMany({ where: { id: productId, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
        if (r.count !== 1) throw new OrderError(`${byId.get(productId)!.name} just sold out. Please update your cart.`);
      }

      const ref = "TS-" + randomBytes(4).toString("hex").toUpperCase();
      await tx.order.create({
        data: {
          ref, name, phone, address,
          paymentMethod: input.paymentMethod,
          promoCode: discount > 0 ? input.promoCode!.trim().toUpperCase() : null,
          subtotal, discount, delivery, total,
          items: { create: items.map((i) => ({ productId: i.productId, name: i.name, size: i.size, qty: i.qty, unitPrice: i.price, image: i.image })) },
        },
      });
      return { ok: true as const, ref };
    });
  } catch (e) {
    if (e instanceof OrderError) return { ok: false, error: e.message };
    throw e;
  }
}

export type OrderWithItems = Order & { items: OrderItem[] };
export type { Order, OrderItem };

export const ORDER_STATUSES = ["pending", "paid", "shipped", "delivered", "cancelled"] as const;

export const getOrderByRef = (ref: string) => prisma.order.findUnique({ where: { ref }, include: { items: true } });

export const listOrders = () => prisma.order.findMany({ orderBy: { id: "desc" }, take: 200, include: { items: true } });

export async function setOrderStatus(id: number, status: string) {
  if (!(ORDER_STATUSES as readonly string[]).includes(status)) return;
  await prisma.$transaction(async (tx) => {
    const o = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!o || o.status === status) return;
    // Cancelling returns stock; un-cancelling takes it again (never below zero).
    if (status === "cancelled") {
      for (const i of o.items) await tx.product.updateMany({ where: { id: i.productId }, data: { stock: { increment: i.qty } } });
    } else if (o.status === "cancelled") {
      for (const i of o.items) {
        await tx.$executeRaw`UPDATE "Product" SET stock = GREATEST(0, stock - ${i.qty}) WHERE id = ${i.productId}`;
      }
    }
    await tx.order.update({ where: { id }, data: { status } });
  });
}

export async function dashboardStats() {
  const [products, lowStock, orders, pending, revenue] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { stock: { lte: 3 }, active: true } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "pending" } }),
    prisma.order.aggregate({ _sum: { total: true }, where: { status: { in: ["paid", "shipped", "delivered"] } } }),
  ]);
  return { products, lowStock, orders, pending, revenue: revenue._sum.total ?? 0 };
}
