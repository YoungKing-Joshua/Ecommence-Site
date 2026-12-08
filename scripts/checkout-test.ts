// Checks pricing, stock and validation rules against a throwaway Postgres schema.
// Needs DATABASE_URL (from .env.local or the environment). Run: npm test
import "./load-env";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { Client } from "pg";

const base = process.env.DATABASE_URL;
if (!base) throw new Error("DATABASE_URL is not set");

// Each run gets its own schema so tests never touch real data and can run in parallel.
const schema = `test_${randomBytes(4).toString("hex")}`;
const url = new URL(base);
url.searchParams.set("schema", schema);
process.env.DATABASE_URL = url.toString();

async function main() {
  execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });

  const { prisma } = await import("../src/lib/db");
  const { seedProducts } = await import("../src/lib/seed");
  const { placeOrder, getOrderByRef, setOrderStatus } = await import("../src/lib/orders");
  const { listProducts, getProductBySlug } = await import("../src/lib/products");

  try {
    const seeded = await seedProducts(prisma);
    assert.equal(await prisma.product.count(), seeded, "seeded catalogue");
    await seedProducts(prisma); // idempotent
    assert.equal(await prisma.product.count(), seeded, "seed is idempotent");

    const shoe = (await getProductBySlug("court-classic-sneakers"))!;
    const coffee = (await getProductBySlug("roasted-coffee-beans"))!;
    const person = { name: "Ama Mensah", phone: "024 000 0000", address: "12 Ring Road, Accra", paymentMethod: "momo" };

    const priced = await listProducts({ categories: ["fashion"], min: 20000, max: 40000 });
    assert.ok(priced.items.length > 0 && priced.items.every((p) => p.price >= 20000 && p.price <= 40000), "price filter");
    assert.ok((await listProducts({ q: "SOFA" })).items.length === 1, "search is case-insensitive");
    const sorted = (await listProducts({ sort: "price-asc", pageSize: 50 })).items.map((p) => p.price);
    assert.deepEqual(sorted, [...sorted].sort((a, b) => a - b), "sort by price");

    let r = await placeOrder({ ...person, lines: [{ productId: shoe.id, size: null, qty: 1 }] });
    assert.equal(r.ok, false, "size required");

    r = await placeOrder({ ...person, lines: [{ productId: coffee.id, size: null, qty: 2 }] });
    assert.ok(r.ok);
    let o = (await getOrderByRef((r as { ref: string }).ref))!;
    assert.deepEqual([o.subtotal, o.delivery, o.total], [15000, 2500, 17500], "delivery fee under GHS 500");

    r = await placeOrder({ ...person, promoCode: "swift10", lines: [{ productId: shoe.id, size: "42", qty: 2 }] });
    assert.ok(r.ok);
    o = (await getOrderByRef((r as { ref: string }).ref))!;
    assert.deepEqual([o.subtotal, o.discount, o.delivery, o.total], [84000, 8400, 0, 75600], "promo and free delivery");
    assert.equal(o.items.length, 1);
    assert.equal((await getProductBySlug(shoe.slug))!.stock, shoe.stock - 2, "stock decremented");

    r = await placeOrder({ ...person, lines: [{ productId: shoe.id, size: "42", qty: 99 }] });
    assert.equal(r.ok, false, "cannot oversell");

    // Two simultaneous orders for the last units: exactly one may win.
    const rare = (await getProductBySlug("two-bedroom-house"))!;
    assert.equal(rare.stock, 1);
    const race = await Promise.all([1, 2].map(() => placeOrder({ ...person, lines: [{ productId: rare.id, size: null, qty: 1 }] })));
    assert.equal(race.filter((x) => x.ok).length, 1, "concurrent orders cannot oversell");
    assert.equal((await getProductBySlug(rare.slug))!.stock, 0);

    await setOrderStatus(o.id, "cancelled");
    assert.equal((await getProductBySlug(shoe.slug))!.stock, shoe.stock, "cancel restores stock");
    await setOrderStatus(o.id, "pending");
    assert.equal((await getProductBySlug(shoe.slug))!.stock, shoe.stock - 2, "un-cancel takes stock again");

    r = await placeOrder({ ...person, phone: "abc", lines: [{ productId: coffee.id, size: null, qty: 1 }] });
    assert.equal(r.ok, false, "phone validated");

    // --- accounts, tracking, reviews, dashboard ---
    const { hashPassword, verifyPassword } = await import("../src/lib/customer");
    const h = await hashPassword("correct horse");
    assert.ok(!h.includes("correct horse"), "password is not stored in plain text");
    assert.ok(await verifyPassword("correct horse", h) && !(await verifyPassword("wrong", h)), "password hash verifies");
    const user = await prisma.user.create({ data: { name: "Test User", email: "t@example.com", passwordHash: h } });
    const { findOrderForTracking, ordersForUser, dashboardStats } = await import("../src/lib/orders");
    r = await placeOrder({ ...person, email: "t@example.com", userId: user.id, lines: [{ productId: coffee.id, size: null, qty: 1 }] }); // no RESEND key: logs and carries on
    assert.ok(r.ok, "order with email succeeds without an email key");
    if (r.ok) {
      assert.ok(await findOrderForTracking(r.ref, "+233240000000"), "tracking matches phone in another format");
      assert.equal(await findOrderForTracking(r.ref, "0241111111"), null, "tracking rejects wrong phone");
      assert.equal((await ordersForUser(user.id)).length, 1, "order history for the account");
    }
    r = await placeOrder({ ...person, email: "nope", lines: [{ productId: coffee.id, size: null, qty: 1 }] });
    assert.equal(r.ok, false, "email validated");
    await prisma.review.create({ data: { productId: coffee.id, userId: user.id, rating: 5, body: "Great" } });
    await assert.rejects(prisma.review.create({ data: { productId: coffee.id, userId: user.id, rating: 4, body: "Again" } }), "one review per user per product");
    const stats = await dashboardStats();
    assert.ok(stats.ordersToday >= 1 && stats.topProducts.length >= 1 && Array.isArray(stats.lowList), "dashboard stats");

    console.log("all checks passed");
  } finally {
    await prisma.$disconnect();
  }
}

async function dropSchema() {
  const c = new Client({ connectionString: base });
  await c.connect();
  await c.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
  await c.end();
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => dropSchema().catch(() => {}));
