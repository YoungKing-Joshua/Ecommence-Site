import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "./db";
import { hashPassword, verifyPassword } from "./password";

const COOKIE = "ts_admin";
const MAX_AGE = 60 * 60 * 8; // 8 hours

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) {
    if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET must be set (16+ chars)");
    return "dev-only-secret-change-me";
  }
  return s;
}

/** The ADMIN_PASSWORD env var is the fallback until a password is set inside admin. */
function envPassword() {
  const p = process.env.ADMIN_PASSWORD;
  if (!p) {
    if (process.env.NODE_ENV === "production") throw new Error("ADMIN_PASSWORD must be set");
    return "admin";
  }
  return p;
}

export const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("hex");

export const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

const stored = () => prisma.adminCredential.findUnique({ where: { id: 1 } });

/** Changes whenever the password changes, so changing it signs out every other admin session. */
const version = (hash: string | undefined) => (hash ? createHash("sha256").update(hash).digest("hex").slice(0, 12) : "env");

export async function checkPassword(input: string) {
  const row = await stored();
  if (row) return verifyPassword(input, row.passwordHash);
  const a = createHmac("sha256", "pw").update(input).digest();
  const b = createHmac("sha256", "pw").update(envPassword()).digest();
  return timingSafeEqual(a, b);
}

/** Saves a new password as a hash only. The env var stays as a recovery fallback (delete the row to use it again). */
export async function setAdminPassword(pw: string) {
  const passwordHash = await hashPassword(pw);
  await prisma.adminCredential.upsert({ where: { id: 1 }, update: { passwordHash }, create: { id: 1, passwordHash } });
}

export async function startAdminSession() {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `admin.${exp}.${version((await stored())?.passwordHash)}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endAdminSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v) return false;
  const i = v.lastIndexOf(".");
  const payload = v.slice(0, i), mac = v.slice(i + 1);
  if (!safeEqual(mac, sign(payload))) return false;
  const [kind, exp, ver] = payload.split(".");
  if (kind !== "admin" || !(Number(exp) > Date.now() / 1000)) return false;
  return ver === version((await stored())?.passwordHash);
}

/** Call at the top of every admin page and every admin server action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}