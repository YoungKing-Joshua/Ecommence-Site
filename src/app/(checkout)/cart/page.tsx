import type { Metadata } from "next";
import { CartCheckout } from "./CartCheckout";

export const metadata: Metadata = { title: "Your cart" };

export default function CartPage() {
  return (
    <main className="wrap pb-16 pt-7">
      <h1 className="mb-5 text-3xl font-bold tracking-tight">Your cart</h1>
      <CartCheckout />
    </main>
  );
}
