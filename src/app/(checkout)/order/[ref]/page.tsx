import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { formatGHS, PAYMENT_METHODS } from "@/lib/money";
import { getOrderByRef } from "@/lib/orders";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Order placed" };

export default async function OrderPage({ params }: { params: Promise<{ ref: string }> }) {
  const found = getOrderByRef((await params).ref);
  if (!found) notFound();
  const { order, items } = found;
  const pay = PAYMENT_METHODS.find((m) => m.id === order.payment_method)?.name ?? order.payment_method;
  return (
    <main className="wrap max-w-[760px] pb-16 pt-8">
      <div className="card p-8">
        <p className="text-sm font-semibold text-green-700">Order placed</p>
        <h1 className="mb-2 mt-1 text-3xl font-bold tracking-tight">Thank you, {order.name.split(" ")[0]}</h1>
        <p className="mb-6 text-muted">Your order reference is <b className="text-ink">{order.ref}</b>. We will call {order.phone} to confirm delivery to {order.address}.</p>
        <ul className="divide-y divide-[#F0F1F5] border-y border-line">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-3 text-[15px]">
              <span>{i.qty} × {i.name}{i.size ? ` (size ${i.size})` : ""}</span>
              <span className="font-semibold">{formatGHS(i.unit_price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 grid gap-2 text-[15px]">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatGHS(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt className="text-muted">Promo {order.promo_code}</dt><dd>-{formatGHS(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd>{order.delivery === 0 ? "Free" : formatGHS(order.delivery)}</dd></div>
          <div className="flex justify-between border-t border-line pt-3 text-xl font-bold"><dt>Total</dt><dd className="text-navy">{formatGHS(order.total)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Payment</dt><dd>{pay}</dd></div>
        </dl>
        <Link href="/products" className="btn btn-navy mt-7 hover:text-white">Keep shopping</Link>
      </div>
    </main>
  );
}
