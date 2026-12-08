import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/account/actions";
import { getCustomer } from "@/lib/customer";
import { formatGHS } from "@/lib/money";
import { ordersForUser } from "@/lib/orders";
import { ProfileForm } from "./AuthForms";

export const metadata: Metadata = { title: "My account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const u = await getCustomer();
  if (!u) redirect("/account/login");
  const orders = await ordersForUser(u.id);
  return (
    <main className="wrap pb-16 pt-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Hello, {u.name.split(" ")[0]}</h1>
        <form action={logoutAction}><button className="btn btn-outline px-5">Log out</button></form>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <div className="min-w-0 flex-[1_1_360px]"><ProfileForm u={{ name: u.name, email: u.email, phone: u.phone, address: u.address }} /></div>
        <section className="min-w-0 flex-[1_1_420px]" aria-labelledby="oh">
          <h2 id="oh" className="mb-3 text-xl font-bold">Order history</h2>
          {orders.length === 0 ? (
            <div className="card p-8 text-center text-muted">No orders yet. <Link href="/products" className="text-navy underline">Start shopping</Link></div>
          ) : (
            <div className="grid gap-3">
              {orders.map((o) => (
                <article key={o.id} className="card p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link href={`/order/${o.ref}`} className="font-bold text-navy">{o.ref}</Link>
                    <span className="rounded-md bg-tint px-2 py-0.5 text-xs font-semibold capitalize text-navy">{o.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted">{o.createdAt.toISOString().slice(0, 10)} · {o.items.reduce((n, i) => n + i.qty, 0)} items · <b className="text-ink">{formatGHS(o.total)}</b></p>
                  <p className="mt-1 text-sm text-gray-700">{o.items.map((i) => i.name).join(", ")}</p>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}