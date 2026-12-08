import Link from "next/link";
import type { Metadata } from "next";
import { CATEGORIES } from "@/lib/categories";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, formatGHS } from "@/lib/money";

export const metadata: Metadata = {
  title: "About us",
  description: "TradeSwift is an online store for fashion, electronics, home, beauty and more, delivered across Ghana.",
};

export default function About() {
  return (
    <main className="wrap max-w-[860px] pb-16 pt-8">
      <h1 className="mb-4 text-3xl font-bold tracking-tight">About TradeSwift</h1>
      <p className="mb-4 text-[17px] leading-relaxed text-gray-700">
        TradeSwift is an online store built for shoppers in Ghana. We bring {CATEGORIES.length} categories together in one place, from everyday fashion and electronics to home, beauty, groceries and more, with clear prices in cedis and delivery to your door.
      </p>
      <p className="mb-8 text-[17px] leading-relaxed text-gray-700">
        Delivery is {formatGHS(DELIVERY_FEE)}, and free on orders over {formatGHS(FREE_DELIVERY_THRESHOLD)}. You can pay with mobile money, card or on delivery, and you can return most items within 7 days.
      </p>
      <div className="mb-8 grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {[
          { t: "Clear prices", d: "Everything is priced in GHS, with the old price shown when something is on sale." },
          { t: "Honest stock", d: "What you see is what we have. Sold-out items are marked and cannot be ordered." },
          { t: "Real help", d: "Questions about an order or a product? Send us a message and a person replies." },
        ].map((x) => (
          <div key={x.t} className="card p-5"><h2 className="mb-1 text-base font-semibold text-navy">{x.t}</h2><p className="text-sm leading-relaxed text-muted">{x.d}</p></div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <Link href="/products" className="btn btn-navy hover:text-white">Start shopping</Link>
        <Link href="/contact" className="btn btn-outline">Contact us</Link>
      </div>
      <p className="mt-8 text-sm text-muted">TradeSwift is a demo store. No real payments are taken and no real goods are shipped.</p>
    </main>
  );
}