import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isAdmin } from "@/lib/auth";
import { getCustomer } from "@/lib/customer";
import { formatGHS, PAYMENT_METHODS } from "@/lib/money";
import { getOrderByRef } from "@/lib/orders";
import { maskPhone } from "@/lib/orderref";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default async function OrderPage({ params }: { params: Promise<{ ref: string }> }) {
  const order = await getOrderByRef((await params).ref);
  if (!order) notFound();
  // Name and address are only for the account that placed the order, or the admin.
  // Everyone else gets the summary and status; full details need the order number plus phone on /track.
  const me = await getCustomer();
  const owner = (me && order.userId === me.id) || (await isAdmin());
  const pay = PAYMENT_METHODS.find((m) => m.id === order.paymentMethod)?.name ?? order.paymentMethod;
  return (
    <main className="wrap max-w-[760px] pb-16 pt-8">
      <div className="card p-8">
        <p className="text-sm font-semibold text-green-700">Order placed</p>
        <h1 className="mb-2 mt-1 text-3xl font-bold tracking-tight">{owner ? `Thank you, ${order.name.split(" ")[0]}` : "Thank you for your order"}</h1>
        <p className="mb-1 text-muted">Order number <b className="break-all text-ink">{order.ref}</b></p>
        <p className="mb-1 text-muted">Status: <b className="capitalize text-ink">{order.status}</b></p>
        <p className="mb-6 text-muted">
          {owner
            ? <>We will call {order.phone} to confirm delivery to {order.address}.</>
            : <>We will call {maskPhone(order.phone)} to confirm delivery. To see the full details, <Link href={`/track?ref=${encodeURIComponent(order.ref)}`} className="text-navy underline">track your order</Link> with your phone number.</>}
        </p>
        <ul className="divide-y divide-[#F0F1F5] border-y border-line">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-3 text-[15px]">
              <span>{i.qty} × {i.name}{i.size ? ` (size ${i.size})` : ""}</span>
              <span className="font-semibold">{formatGHS(i.unitPrice * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid gap-2 text-[15px]">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatGHS(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Promo {order.promoCode}</dt><dd>-{formatGHS(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.delivery === 0 ? "Free" : formatGHS(order.delivery)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-xl font-bold"><dt>Total</dt><dd className="text-navy">{formatGHS(order.total)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Payment</dt><dd>{pay}</dd></div>
        </dl>
        <p role="note" className="mt-5 rounded-control border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-900">Demo store. No real payments are taken.</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/products" className="btn btn-navy hover:text-white">Keep shopping</Link>
          <Link href={`/track?ref=${encodeURIComponent(order.ref)}`} className="btn btn-outline">Track this order</Link>
        </div>
      </div>
    </main>
  );
}