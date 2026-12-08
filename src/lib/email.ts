import { formatGHS } from "./money";
import type { OrderWithItems } from "./orders";

type Mail = { to: string; subject: string; html: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

/**
 * Sends through Resend's HTTP API. Keys come from env vars. With no RESEND_API_KEY the email is only
 * logged, and a failure never breaks the caller (an order must not fail because mail did).
 */
export async function sendEmail(m: Mail) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log(`[email skipped: RESEND_API_KEY not set] to=${m.to} subject="${m.subject}"`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || "TradeSwift <onboarding@resend.dev>", to: [m.to], subject: m.subject, html: m.html }),
    });
    if (!res.ok) console.error("[email failed]", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("[email failed]", e);
    return false;
  }
}

function orderTable(o: OrderWithItems) {
  const rows = o.items
    .map((i) => `<tr><td style="padding:4px 12px 4px 0">${esc(i.name)}${i.size ? ` (size ${esc(i.size)})` : ""} × ${i.qty}</td><td style="text-align:right">${formatGHS(i.unitPrice * i.qty)}</td></tr>`)
    .join("");
  return `<table style="border-collapse:collapse;font-size:14px">${rows}
    <tr><td style="padding-top:8px">Delivery</td><td style="text-align:right;padding-top:8px">${o.delivery ? formatGHS(o.delivery) : "Free"}</td></tr>
    ${o.discount ? `<tr><td>Promo ${esc(o.promoCode ?? "")}</td><td style="text-align:right">-${formatGHS(o.discount)}</td></tr>` : ""}
    <tr><td style="font-weight:700;padding-top:8px">Total</td><td style="text-align:right;font-weight:700;padding-top:8px">${formatGHS(o.total)}</td></tr></table>`;
}

/** Customer receipt plus an alert to ADMIN_EMAIL. Fire-and-forget safe: never throws. */
export async function sendOrderEmails(o: OrderWithItems) {
  const track = `${siteUrl()}/track?ref=${encodeURIComponent(o.ref)}`;
  const jobs: Promise<unknown>[] = [];
  if (o.email) {
    jobs.push(sendEmail({
      to: o.email,
      subject: `Your TradeSwift order ${o.ref}`,
      html: `<div style="font-family:Arial,sans-serif;color:#111827"><h2>Thanks, ${esc(o.name)}!</h2>
        <p>We received your order <b>${o.ref}</b>. This is a demo store, so no payment was taken.</p>
        ${orderTable(o)}
        <p style="font-size:14px">Delivering to: ${esc(o.address)}</p>
        <p style="font-size:14px">Track it any time with <a href="${track}">this link</a>. You will be asked for the phone number on the order.</p></div>`,
    }));
  }
  const admin = process.env.ADMIN_EMAIL;
  if (admin) {
    jobs.push(sendEmail({
      to: admin,
      subject: `New order ${o.ref} · ${formatGHS(o.total)}`,
      html: `<div style="font-family:Arial,sans-serif;color:#111827"><h2>New order ${o.ref}</h2>
        <p>${esc(o.name)} · ${esc(o.phone)}${o.email ? ` · ${esc(o.email)}` : ""}<br>${esc(o.address)}</p>${orderTable(o)}
        <p><a href="${siteUrl()}/admin/orders">Open orders in admin</a></p></div>`,
    }));
  } else {
    console.log(`[admin alert skipped: ADMIN_EMAIL not set] order=${o.ref}`);
  }
  await Promise.allSettled(jobs);
}