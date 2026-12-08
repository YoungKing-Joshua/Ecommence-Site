import Link from "next/link";
import { formatGHS } from "@/lib/money";
import { dashboardStats } from "@/lib/orders";

export default async function Dashboard() {
  const s = await dashboardStats();
  const tiles = [
    { label: "Products", value: s.products, href: "/admin/products" },
    { label: "Low stock (3 or fewer)", value: s.lowStock, href: "/admin/products" },
    { label: "Orders", value: s.orders, href: "/admin/orders" },
    { label: "Pending orders", value: s.pending, href: "/admin/orders" },
    { label: "Revenue (paid, shipped, delivered)", value: formatGHS(s.revenue), href: "/admin/orders" },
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
    </>
  );
}
