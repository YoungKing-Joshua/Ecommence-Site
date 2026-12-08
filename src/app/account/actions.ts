"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { endCustomerSession, getCustomer, hashPassword, startCustomerSession, verifyPassword } from "@/lib/customer";
import { clearFailures, clientIp, hit, lockedFor, recordFailure, waitText } from "@/lib/ratelimit";

export type FormState = { error?: string; ok?: string } | undefined;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Only same-site paths, so a login link can never bounce someone to another website. */
const safeNext = (n: unknown) => (typeof n === "string" && /^\/(?!\/)[\w\-./?=&%]*$/.test(n) ? n : "/account");

export async function signupAction(_: FormState, fd: FormData): Promise<FormState> {
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const ip = await clientIp();
  const cap = await hit(`signup:${ip}`, 5, 3600);
  if (!cap.ok) return { error: `Too many sign-ups from this connection. Please try again in ${waitText(cap.retryAfter)}.` };
  if (name.length < 2) return { error: "Enter your name." };
  if (!EMAIL.test(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Use a password of at least 8 characters." };
  if (password.length > 200) return { error: "That password is too long." };
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) return { error: "An account with this email already exists. Try logging in." };
  const u = await prisma.user.create({ data: { name, email, passwordHash: await hashPassword(password) } });
  await startCustomerSession(u.id);
  redirect(safeNext(fd.get("next")));
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  const ip = await clientIp();
  // Locks by account and by connection, so guessing one account or many accounts both get slowed down.
  const left = Math.max(await lockedFor(`login-email:${email}`), await lockedFor(`login-ip:${ip}`));
  if (left > 0) return { error: `Too many failed attempts. Please try again in ${waitText(left)}.` };
  const u = await prisma.user.findUnique({ where: { email } });
  if (!u || !(await verifyPassword(password, u.passwordHash))) {
    await recordFailure(`login-email:${email}`, { limit: 6, windowSec: 15 * 60, lockSec: 10 * 60 });
    await recordFailure(`login-ip:${ip}`, { limit: 20, windowSec: 15 * 60, lockSec: 15 * 60 });
    return { error: "Wrong email or password." };
  }
  await clearFailures(`login-email:${email}`);
  await startCustomerSession(u.id);
  redirect(safeNext(fd.get("next")));
}

export async function logoutAction() {
  await endCustomerSession();
  redirect("/");
}

export async function saveProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const u = await getCustomer();
  if (!u) redirect("/account/login");
  const name = String(fd.get("name") ?? "").trim();
  const phone = String(fd.get("phone") ?? "").replace(/[\s-]/g, "");
  const address = String(fd.get("address") ?? "").trim();
  if (name.length < 2) return { error: "Enter your name." };
  if (phone && !/^\+?\d{9,15}$/.test(phone)) return { error: "Enter a valid phone number." };
  await prisma.user.update({ where: { id: u.id }, data: { name, phone, address } });
  revalidatePath("/account");
  return { ok: "Saved." };
}