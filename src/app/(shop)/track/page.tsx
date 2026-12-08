import Link from "next/link";
import type { Metadata } from "next";
import { formatGHS } from "@/lib/money";
import { findOrderForTracking, ORDER_STATUSES } from "@/lib/orders";
import { clientIp, hit, waitText } from "@/lib/ratelimit";

export const metadata: Metadata = { title: "Track my order", description: "Check the status of your TradeSwift order with your order number and phone number." };
export const dynamic = "force-dynamic";

const STEPS = ORDER_STATUSES.filter((s) => s !== "cancelled");

export default async function TrackPage({ searchParams }: { searchParams: Promise<{ ref?: string; phone?: string }> }) {
  const { ref = "", phone = "" } = await searchParams;
  const searched = Boolean(ref || phone);
  // 15 lookups per 10 minutes per visitor, shared across server instances.
  const cap = ref && phone ? await hit(`track:${await clientIp()}`, 15, 600) : ({ ok: true } as const);
  const order = ref && phone && cap.ok ? await findOrderForTracking(ref, phone) : null;
  const at = order ? STEPS.indexOf(order.status as (typeof STEPS)[number]) : -1;
  return (
    <main className="wrap max-w-[760px] pb-16 pt-8">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Track my order</h1>
      <p className="mb-5 text-muted">Enter the order number from your confirmation (it starts with TS-) and the phone number you used.</p>
      <form className="card grid gap-4 p-6" role="search" aria-label="Track an order">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
          <div><label htmlFor="ref" className="mb-1.5 block text-sm font-medium">Order number</label><input id="ref" name="ref" defaultValue={ref} required placeholder="TS-XXXXX-XXXXX-XXXXX-XXXXX" autoCapitalize="characters" className="field" /></div>
          <div><label htmlFor="phone" className="mb-1.5 block text-sm font-medium">Phone number</label><input id="phone" name="phone" type="tel" defaultValue={phone} required placeholder="024 000 0000" className="field" /></div>
        </div>
        <div><button className="btn btn-navy">Track order</button></div>
      </form>

      {!cap.ok && <p role="alert" className="mt-5 rounded-control border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">You have searched a lot in a short time. Please try again in {waitText(cap.retryAfter)}.</p>}
      {searched && !order && cap.ok && <p role="alert" className="mt-5 rounded-control border border-red-200 bg-red-50 p-4 text-sm text-red-800">We could not find an order with that number and phone. Check both and try again, or <Link href="/contact" className="underline">contact us</Link>.</p>}

      {order && (
        <section className="card mt-5 p-6" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-bold">{order.ref}</h2>
            <span className="rounded-md bg-tint px-2.5 py-1 text-sm font-semibold capitalize text-navy">{order.status}</span>
          </div>
          <p className="mt-1 text-sm text-muted">Placed {order.createdAt.toISOString().slice(0, 10)} · Delivering to {order.address}</p>
          {order.status === "cancelled" ? (
            <p className="mt-4 text-sm font-medium text-red-700">This order was cancelled.</p>
          ) : (
            <ol className="mt-5 grid grid-cols-4 gap-2 text-center text-xs sm:text-sm" aria-label="Order progress">
              {STEPS.map((s, k) => (
                <li key={s} className={`rounded-control px-1 py-2 font-medium capitalize ${k <= at ? "bg-navy text-white" : "bg-tint text-muted"}`}>{s}</li>
              ))}
            </ol>
          )}
          <ul className="mt-5 divide-y divide-[#F0F1F5] border-y border-line text-[15px]">
            {order.items.map((i) => <li key={i.id} className="flex justify-between gap-4 py-2.5"><span>{i.qty} × {i.name}{i.size ? ` (size ${i.size})` : ""}</span><span className="font-semibold">{formatGHS(i.unitPrice * i.qty)}</span></li>)}
          </ul>
          <p className="mt-3 text-right text-lg font-bold text-navy">Total {formatGHS(order.total)}</p>
        </section>
      )}
    </main>
  );
}