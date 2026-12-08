import { randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "./db";
import { safeEqual, sign } from "./auth";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "ts_user";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

/** Passwords are stored as scrypt hashes with a random salt, never in plain text. */
export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const hash = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [alg, saltHex, hashHex] = stored.split("$");
  if (alg !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(pw, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function startCustomerSession(userId: number) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `user.${userId}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endCustomerSession() {
  (await cookies()).delete(COOKIE);
}

/** The signed-in customer, or null for guests. Safe to call from any server component or action. */
export const getCustomer = cache(async () => {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return null;
  const i = v.lastIndexOf(".");
  const payload = v.slice(0, i);
  if (!safeEqual(v.slice(i + 1), sign(payload))) return null;
  const [kind, id, exp] = payload.split(".");
  if (kind !== "user" || !(Number(exp) > Date.now() / 1000)) return null;
  const u = await prisma.user.findUnique({ where: { id: Number(id) } });
  return u ?? null;
});

export type Customer = NonNullable<Awaited<ReturnType<typeof getCustomer>>>;

// Brute-force brake for customer logins: 8 failures per 10 minutes per email (per server process).
const attempts = new Map<string, number[]>();
export function loginThrottled(email: string, record = false) {
  const now = Date.now();
  const list = (attempts.get(email) ?? []).filter((t) => now - t < 10 * 60_000);
  if (record) list.push(now);
  attempts.set(email, list);
  return list.length >= 8;
}