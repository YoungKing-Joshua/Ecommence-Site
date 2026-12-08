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
    // (Houses and cars are enquiry-only now, so use a normal product with exactly one unit left.)
    await prisma.product.update({ where: { slug: "raw-shea-butter" }, data: { stock: 1 } });
    const rare = (await getProductBySlug("raw-shea-butter"))!;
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

    // --- hardening: refs, masking, shared rate limits, admin password ---
    const { newOrderRef, normalizeRef, maskPhone } = await import("../src/lib/orderref");
    const ref1 = newOrderRef();
    assert.match(ref1, /^TS(-[A-Z2-9]{5}){4}$/, "order ref is long and random");
    assert.notEqual(ref1, newOrderRef(), "refs differ");
    assert.equal(normalizeRef(ref1.toLowerCase().replace(/-/g, " ")), ref1, "ref is forgiving about case and dashes");
    assert.equal(normalizeRef("ts-1a2b3c4d"), "TS-1A2B3C4D", "old short refs still resolve");
    assert.equal(maskPhone("0245550000"), "024•••••00", "phone is masked");
    const rl = await import("../src/lib/ratelimit");
    const ok3 = [await rl.hit("t:a", 3, 60), await rl.hit("t:a", 3, 60), await rl.hit("t:a", 3, 60)].every((x) => x.ok);
    const fourth = await rl.hit("t:a", 3, 60);
    assert.ok(ok3 && !fourth.ok && fourth.retryAfter > 0, "hit() blocks after the limit with a wait time");
    assert.ok((await rl.hit("t:b", 3, 60)).ok, "other keys are unaffected");
    for (let i = 0; i < 4; i++) await rl.recordFailure("t:login", { limit: 5, windowSec: 60, lockSec: 120 });
    assert.equal(await rl.lockedFor("t:login"), 0, "not locked before the limit");
    await rl.recordFailure("t:login", { limit: 5, windowSec: 60, lockSec: 120 });
    const left = await rl.lockedFor("t:login");
    assert.ok(left > 100 && left <= 120, "locked after repeated failures");
    await rl.clearFailures("t:login");
    assert.equal(await rl.lockedFor("t:login"), 0, "success clears the lock");
    const pw = await import("../src/lib/password");
    await prisma.adminCredential.create({ data: { id: 1, passwordHash: await pw.hashPassword("a-new-admin-password") } });
    const stored = (await prisma.adminCredential.findUnique({ where: { id: 1 } }))!.passwordHash;
    assert.ok(stored.startsWith("scrypt$") && !stored.includes("a-new-admin-password"), "admin password stored only as a hash");

    // --- enquiries and new arrivals ---
    const house = await prisma.product.findFirst({ where: { category: "real-estate" } });
    assert.ok(house, "seed has a real estate listing");
    const rh = await placeOrder({ ...person, lines: [{ productId: house!.id, size: null, qty: 1 }] });
    assert.ok(!rh.ok && /enquiry/i.test(rh.error), "real estate cannot be ordered through the cart");
    const { newArrivals, trendingProducts } = await import("../src/lib/products");
    const trend = await trendingProducts(8);
    const arrivals = await newArrivals(8, trend.map((p) => p.id));
    assert.equal(arrivals.length, 8, "new arrivals fills 8");
    assert.ok(arrivals.every((a) => !trend.some((t) => t.id === a.id)), "new arrivals skip trending products");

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
