import Link from "next/link";
import { formatGHS } from "@/lib/money";
import { dashboardStats } from "@/lib/orders";
import { LOW_STOCK } from "@/lib/stock";

export default async function Dashboard() {
  const s = await dashboardStats();
  const tiles = [
    { label: "Orders today", value: s.ordersToday, href: "/admin/orders" },
    { label: "Revenue today", value: formatGHS(s.revenueToday), href: "/admin/orders" },
    { label: "Revenue (paid, shipped, delivered)", value: formatGHS(s.revenue), href: "/admin/orders" },
    { label: "Pending orders", value: s.pending, href: "/admin/orders?status=pending" },
    { label: `Low stock (${LOW_STOCK} or fewer)`, value: s.lowStock, href: "/admin/products?stock=low" },
    { label: "Products", value: s.products, href: "/admin/products" },
  ];
  return (
    <>
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Dashboard</h1>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-4">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="card block p-5 text-ink">
            <div className="text-sm text-muted">{t.label}</div>
            <div className="mt-1 text-2xl font-bold text-navy">{t.value}</div>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4">
        <section className="card p-5" aria-labelledby="top-h">
          <h2 id="top-h" className="mb-3 text-lg font-bold">Top products</h2>
          {s.topProducts.length === 0 ? <p className="text-sm text-muted">No sales yet.</p> : (
            <ol className="divide-y divide-[#F0F1F5] text-sm">
              {s.topProducts.map((t) => <li key={t.id} className="flex justify-between gap-4 py-2"><Link href={`/admin/products/${t.id}`} className="text-ink">{t.name}</Link><span className="font-semibold">{t.sold} sold</span></li>)}
            </ol>
          )}
        </section>
        <section className="card p-5" aria-labelledby="low-h">
          <h2 id="low-h" className="mb-3 text-lg font-bold">Low stock</h2>
          {s.lowList.length === 0 ? <p className="text-sm text-muted">Everything is well stocked.</p> : (
            <ul className="divide-y divide-[#F0F1F5] text-sm">
              {s.lowList.map((p) => (
                <li key={p.id} className="flex justify-between gap-4 py-2">
                  <Link href={`/admin/products/${p.id}`} className="text-ink">{p.name}</Link>
                  <span className={`font-semibold ${p.stock === 0 ? "text-red-700" : "text-amber-700"}`}>{p.stock === 0 ? "Sold out" : `${p.stock} left`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}