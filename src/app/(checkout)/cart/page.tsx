import type { Metadata } from "next";
import { getCustomer } from "@/lib/customer";
import { CartCheckout } from "./CartCheckout";

export const metadata: Metadata = { title: "Your cart" };

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const u = await getCustomer();
  return (
    <main className="wrap pb-16 pt-7">
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Your cart</h1>
      <CartCheckout customer={u ? { name: u.name, email: u.email, phone: u.phone, address: u.address } : null} />
    </main>
  );
}
