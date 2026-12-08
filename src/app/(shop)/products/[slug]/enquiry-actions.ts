"use server";

import { prisma } from "@/lib/db";
import { isEnquiry } from "@/lib/categories";
import { sendEmail } from "@/lib/email";
import { clientIp, hit, waitText } from "@/lib/ratelimit";

export type EnquiryState = { error?: string; ok?: string } | undefined;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** An enquiry is a contact message tied to a product; it lands in the admin Messages inbox. */
export async function sendEnquiryAction(productId: number, _: EnquiryState, fd: FormData): Promise<EnquiryState> {
  if (String(fd.get("website") ?? "")) return { ok: "Thanks, your enquiry was sent." }; // honeypot
  const name = String(fd.get("name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim();
  const phone = String(fd.get("phone") ?? "").replace(/[\s-]/g, "");
  const message = String(fd.get("message") ?? "").trim();
  if (name.length < 2) return { error: "Enter your name." };
  if (!email && !phone) return { error: "Give an email or a phone number so we can reply." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (phone && !/^\+?\d{9,15}$/.test(phone)) return { error: "Enter a valid phone number." };
  if (message.length < 5) return { error: "Tell us a little about what you need." };
  if (message.length > 3000 || name.length > 100 || email.length > 200) return { error: "That is too long. Please shorten it." };

  const p = await prisma.product.findFirst({ where: { id: productId, active: true } });
  if (!p || !isEnquiry(p)) return { error: "This listing is no longer available." };

  const cap = await hit(`enquiry:${await clientIp()}`, 5, 3600);
  if (!cap.ok) return { error: `You have sent several enquiries already. Please try again in ${waitText(cap.retryAfter)}.` };

  await prisma.contactMessage.create({ data: { name, email, phone, message, productId: p.id, productName: p.name } });
  if (process.env.ADMIN_EMAIL) {
    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `Enquiry: ${p.name}`,
      html: `<p><b>${esc(name)}</b> ${esc(email)} ${esc(phone)}</p><p>About: <b>${esc(p.name)}</b></p><p style="white-space:pre-wrap">${esc(message)}</p>`,
    });
  }
  return { ok: "Thanks, your enquiry was sent. We will get back to you soon." };
}