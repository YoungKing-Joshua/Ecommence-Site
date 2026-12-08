"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/db";
import { sendEmail } from "@/lib/email";

export type ContactState = { error?: string; ok?: string } | undefined;

// Max 5 messages per hour per visitor (per server process): a brake on spam, not a guarantee.
const hits = new Map<string, number[]>();
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendContactAction(_: ContactState, fd: FormData): Promise<ContactState> {
  if (String(fd.get("website") ?? "")) return { ok: "Thanks, your message was sent." }; // bot: pretend success, store nothing
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim();
  const message = String(fd.get("message") ?? "").trim();
  if (name.length < 2) return { error: "Enter your name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (message.length < 10) return { error: "Write a few more words so we can help." };
  if (message.length > 3000 || name.length > 100 || email.length > 200) return { error: "That is too long. Please shorten it." };

  const ip = ((await headers()).get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  if (recent.length >= 5) return { error: "You have sent several messages already. Please try again later." };
  hits.set(ip, [...recent, now]);

  await prisma.contactMessage.create({ data: { name, email, message } });
  if (process.env.ADMIN_EMAIL) {
    await sendEmail({ to: process.env.ADMIN_EMAIL, subject: `New message from ${name}`, html: `<p><b>${esc(name)}</b> (${esc(email)})</p><p style="white-space:pre-wrap">${esc(message)}</p>` });
  }
  return { ok: "Thanks, your message was sent. We will reply by email." };
}