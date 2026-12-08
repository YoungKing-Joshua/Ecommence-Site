import { headers } from "next/headers";
import { prisma } from "./db";

/**
 * Rate limits kept in Postgres, so every serverless instance shares the same counters.
 * Two styles:
 *  - hit(): count every call in a fixed window (contact, signup, tracking)
 *  - recordFailure()/lockedFor(): count failures only and lock the key for a while (logins)
 * If the database hiccups the limiter lets the request through rather than blocking real customers.
 */

export async function clientIp() {
  const h = await headers();
  return (h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim().slice(0, 64);
}

export type Limited = { ok: true } | { ok: false; retryAfter: number };

/** "about a minute" / "about 12 minutes" for friendly error messages. */
export const waitText = (seconds: number) => (seconds <= 90 ? "about a minute" : seconds < 5400 ? `about ${Math.ceil(seconds / 60)} minutes` : `about ${Math.ceil(seconds / 3600)} hours`);

const NOW = `(now() at time zone 'utc')`; // columns are timestamp without time zone, stored as UTC

async function bump(key: string, windowSec: number) {
  const rows = await prisma.$queryRawUnsafe<{ count: number; ttl: number }[]>(
    `INSERT INTO "RateLimit" ("key", "count", "windowStart") VALUES ($1, 1, ${NOW})
     ON CONFLICT ("key") DO UPDATE SET
       "count" = CASE WHEN "RateLimit"."windowStart" < ${NOW} - ($2::int * interval '1 second') THEN 1 ELSE "RateLimit"."count" + 1 END,
       "windowStart" = CASE WHEN "RateLimit"."windowStart" < ${NOW} - ($2::int * interval '1 second') THEN ${NOW} ELSE "RateLimit"."windowStart" END
     RETURNING "count", GREATEST(1, ceil(extract(epoch from ("windowStart" + ($2::int * interval '1 second') - ${NOW})))::int) AS ttl`,
    key,
    windowSec,
  );
  if (Math.random() < 0.01) {
    prisma.$executeRawUnsafe(`DELETE FROM "RateLimit" WHERE "windowStart" < ${NOW} - interval '1 day' AND ("lockedUntil" IS NULL OR "lockedUntil" < ${NOW})`).catch(() => {});
  }
  return rows[0];
}

/** Allow at most `limit` calls per `windowSec` for this key. */
export async function hit(key: string, limit: number, windowSec: number): Promise<Limited> {
  try {
    const r = await bump(key, windowSec);
    return r.count > limit ? { ok: false, retryAfter: r.ttl } : { ok: true };
  } catch (e) {
    console.error("rate limit check failed (allowing)", e);
    return { ok: true };
  }
}

/** Seconds left on a lockout for this key, or 0. */
export async function lockedFor(key: string): Promise<number> {
  try {
    const r = await prisma.rateLimit.findUnique({ where: { key: `lock:${key}` } });
    if (!r?.lockedUntil) return 0;
    const left = Math.ceil((r.lockedUntil.getTime() - Date.now()) / 1000);
    return left > 0 ? left : 0;
  } catch (e) {
    console.error("lockout check failed (allowing)", e);
    return 0;
  }
}

/** Count a failed attempt; after `limit` failures in `windowSec`, lock the key for `lockSec`. */
export async function recordFailure(key: string, o: { limit: number; windowSec: number; lockSec: number }) {
  try {
    const r = await bump(`fail:${key}`, o.windowSec);
    if (r.count >= o.limit) {
      await prisma.$executeRawUnsafe(
        `INSERT INTO "RateLimit" ("key", "count", "windowStart", "lockedUntil") VALUES ($1, 0, ${NOW}, ${NOW} + ($2::int * interval '1 second'))
         ON CONFLICT ("key") DO UPDATE SET "lockedUntil" = ${NOW} + ($2::int * interval '1 second')`,
        `lock:${key}`,
        o.lockSec,
      );
      await prisma.rateLimit.deleteMany({ where: { key: `fail:${key}` } });
    }
  } catch (e) {
    console.error("recording failure failed", e);
  }
}

export async function clearFailures(key: string) {
  await prisma.rateLimit.deleteMany({ where: { key: { in: [`fail:${key}`, `lock:${key}`] } } }).catch(() => {});
}