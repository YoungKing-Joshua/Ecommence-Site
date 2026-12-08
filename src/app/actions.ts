"use server";

import { discountFor, PROMO_CODES } from "@/lib/money";
import { placeOrder, type CartLineInput, type PlaceOrderResult } from "@/lib/orders";
import { isEnquiry } from "@/lib/categories";
import { getCustomer } from "@/lib/customer";
import { getProductById } from "@/lib/products";

export type Fresh = { productId: number; price: number; stock: number; name: string; image: string; available: boolean };

/** Current price and stock for the cart's products, so stale carts are corrected. */
export async function refreshCart(ids: number[]): Promise<Fresh[]> {
  return Promise.all(
    ids.slice(0, 50).map(async (id) => {
      const p = Number.isInteger(id) ? await getProductById(id) : null;
      return p && p.active && !isEnquiry(p)
        ? { productId: id, price: p.price, stock: p.stock, name: p.name, image: p.image, available: p.stock > 0 }
        : { productId: id, price: 0, stock: 0, name: "", image: "", available: false };
    }),
  );
}

export async function checkPromo(code: string, subtotal: number): Promise<{ ok: boolean; message: string; discount: number }> {
  const c = code.trim().toUpperCase();
  if (!c) return { ok: false, message: "Enter a promo code.", discount: 0 };
  if (!PROMO_CODES[c]) return { ok: false, message: "That code is not valid.", discount: 0 };
  return { ok: true, message: `${PROMO_CODES[c]}% off applied.`, discount: discountFor(subtotal, c) };
}

export async function placeOrderAction(input: {
  name: string; phone: string; address: string; email?: string; paymentMethod: string; promoCode?: string; lines: CartLineInput[];
}): Promise<PlaceOrderResult> {
  try {
    return await placeOrder({
      name: String(input.name ?? ""),
      phone: String(input.phone ?? ""),
      address: String(input.address ?? ""),
      email: String(input.email ?? ""),
      userId: (await getCustomer())?.id ?? null, // from the signed cookie, never from the client
      paymentMethod: String(input.paymentMethod ?? ""),
      promoCode: input.promoCode ? String(input.promoCode) : undefined,
      lines: Array.isArray(input.lines)
        ? input.lines.map((l) => ({ productId: Number(l.productId), size: l.size ? String(l.size) : null, qty: Number(l.qty) }))
        : [],
    });
  } catch (e) {
    console.error("placeOrder failed", e);
    return { ok: false, error: "Something went wrong placing your order. Please try again." };
  }
}
