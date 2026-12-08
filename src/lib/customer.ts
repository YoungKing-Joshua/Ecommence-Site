import { cache } from "react";
import { cookies } from "next/headers";
import { prisma } from "./db";
import { safeEqual, sign } from "./auth";
import { hashPassword, verifyPassword } from "./password";

const COOKIE = "ts_user";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export { hashPassword, verifyPassword };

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
