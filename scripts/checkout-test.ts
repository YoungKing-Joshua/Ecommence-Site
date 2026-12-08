// Checks pricing, stock and validation rules against a throwaway database.
// Run: npm test
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tradeswift-"));
process.env.DATABASE_PATH = path.join(dir, "test.db");

async function main() {
  const { placeOrder, getOrderByRef, setOrderStatus } = await import("../src/lib/orders");
  const { listProducts, getProductBySlug } = await import("../src/lib/products");

  const shoe = getProductBySlug("court-classic-sneakers")!;
  const coffee = getProductBySlug("roasted-coffee-beans")!;
  const base = { name: "Ama Mensah", phone: "024 000 0000", address: "12 Ring Road, Accra", paymentMethod: "momo" };

  assert.equal(listProducts({}).total, 39, "seeded catalogue");
  assert.equal(listProducts({ categories: ["fashion"], min: 20000, max: 40000 }).items.every((p) => p.price >= 20000 && p.price <= 40000), true, "price filter");

  let r = placeOrder({ ...base, lines: [{ productId: shoe.id, size: null, qty: 1 }] });
  assert.equal(r.ok, false, "size required");

  r = placeOrder({ ...base, lines: [{ productId: coffee.id, size: null, qty: 2 }] });
  assert.ok(r.ok);
  let o = getOrderByRef((r as { ref: string }).ref)!.order;
  assert.deepEqual([o.subtotal, o.delivery, o.total], [15000, 2500, 17500], "delivery fee under GHS 500");

  r = placeOrder({ ...base, promoCode: "swift10", lines: [{ productId: shoe.id, size: "42", qty: 2 }] });
  assert.ok(r.ok);
  o = getOrderByRef((r as { ref: string }).ref)!.order;
  assert.deepEqual([o.subtotal, o.discount, o.delivery, o.total], [84000, 8400, 0, 75600], "promo and free delivery");
  assert.equal(getProductBySlug(shoe.slug)!.stock, shoe.stock - 2, "stock decremented");

  r = placeOrder({ ...base, lines: [{ productId: shoe.id, size: "42", qty: 99 }] });
  assert.equal(r.ok, false, "cannot oversell");

  setOrderStatus(o.id, "cancelled");
  assert.equal(getProductBySlug(shoe.slug)!.stock, shoe.stock, "cancel restores stock");

  r = placeOrder({ ...base, phone: "abc", lines: [{ productId: coffee.id, size: null, qty: 1 }] });
  assert.equal(r.ok, false, "phone validated");

  console.log("all checks passed");
}

main()
  .finally(async () => {
    (await import("../src/lib/db")).db().close();
    try { fs.rmSync(dir, { recursive: true, force: true }); } catch { /* temp dir, ignore */ }
  })
  .catch((e) => { console.error(e); process.exit(1); });
