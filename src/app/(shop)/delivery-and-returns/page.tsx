import Link from "next/link";
import type { Metadata } from "next";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, formatGHS, PAYMENT_METHODS } from "@/lib/money";

export const metadata: Metadata = {
  title: "Delivery and returns",
  description: "Delivery fees, free delivery threshold, payment options and how returns work at TradeSwift.",
};

export default function DeliveryReturns() {
  return (
    <main className="wrap max-w-[860px] pb-16 pt-8">
      <h1 className="mb-6 text-3xl font-bold tracking-tight">Delivery and returns</h1>

      <section id="shipping" className="card mb-5 scroll-mt-4 p-6">
        <h2 className="mb-2 text-xl font-bold">Delivery</h2>
        <ul className="grid list-disc gap-1.5 pl-5 text-[15px] leading-relaxed text-gray-700">
          <li>Delivery costs {formatGHS(DELIVERY_FEE)}. Orders over {formatGHS(FREE_DELIVERY_THRESHOLD)} (after any promo code) are delivered free.</li>
          <li>We deliver across Accra and Kumasi. Expect 1 to 2 days in Accra.</li>
          <li>We call the number on your order to confirm the delivery address.</li>
          <li>Follow your order any time on <Link href="/track" className="text-navy underline">Track my order</Link>.</li>
        </ul>
      </section>

      <section id="payment" className="card mb-5 scroll-mt-4 p-6">
        <h2 className="mb-2 text-xl font-bold">Payment options</h2>
        <ul className="grid gap-1.5 text-[15px] text-gray-700">
          {PAYMENT_METHODS.map((m) => <li key={m.id}><b>{m.name}</b>: {m.text}</li>)}
        </ul>
        <p role="note" className="mt-3 rounded-control border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-900">Demo store. No real payments are taken.</p>
      </section>

      <section id="returns" className="card scroll-mt-4 p-6">
        <h2 className="mb-2 text-xl font-bold">Returns</h2>
        <ul className="grid list-disc gap-1.5 pl-5 text-[15px] leading-relaxed text-gray-700">
          <li>You can return most items within 7 days of delivery, free of charge.</li>
          <li>Items should be unused and in their original packaging.</li>
          <li>To start a return, <Link href="/contact" className="text-navy underline">send us a message</Link> with your order number.</li>
          <li>Cancelled orders return their items to stock straight away.</li>
        </ul>
      </section>
    </main>
  );
}