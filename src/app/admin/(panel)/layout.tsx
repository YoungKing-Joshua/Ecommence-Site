import Link from "next/link";
import { Logo } from "@/components/Header";
import { requireAdmin } from "@/lib/auth";
import { logoutAction } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false } };

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
          <Logo />
          <span className="rounded-md bg-tint px-2 py-1 text-xs font-semibold text-navy">Admin</span>
          <nav aria-label="Admin" className="flex gap-5 text-[15px] font-medium">
            <Link href="/admin" className="flex min-h-11 items-center">Dashboard</Link>
            <Link href="/admin/products" className="flex min-h-11 items-center">Products</Link>
            <Link href="/admin/orders" className="flex min-h-11 items-center">Orders</Link>
            <Link href="/admin/messages" className="flex min-h-11 items-center">Messages</Link>
            <Link href="/admin/settings" className="flex min-h-11 items-center">Settings</Link>
          </nav>
          <div className="ml-auto flex items-center gap-4">
            <Link href="/" className="text-sm text-navy underline">View store</Link>
            <form action={logoutAction}><button className="btn btn-outline h-11 px-4 text-sm">Log out</button></form>
          </div>
        </div>
      </header>
      <main className="wrap pb-16 pt-6">{children}</main>
    </>
  );
}
