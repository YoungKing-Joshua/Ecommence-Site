import type { Metadata } from "next";
import { WishlistView } from "./WishlistView";

export const metadata: Metadata = { title: "My wishlist", robots: { index: false } };

export default function WishlistPage() {
  return (
    <main className="wrap pb-16 pt-8">
      <h1 className="mb-5 text-3xl font-bold tracking-tight">My wishlist</h1>
      <WishlistView />
    </main>
  );
}