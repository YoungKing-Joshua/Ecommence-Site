import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WishlistProvider } from "@/components/WishlistProvider";
import { getCustomer } from "@/lib/customer";
import { prisma } from "@/lib/db";
import { FREE_DELIVERY_THRESHOLD, formatGHS } from "@/lib/money";

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const u = await getCustomer();
  const saved = u ? (await prisma.wishlistItem.findMany({ where: { userId: u.id }, select: { productId: true } })).map((w) => w.productId) : null;
  return (
    <WishlistProvider account={saved}>
      <div className="bg-navy px-4 py-2.5 text-center text-[13px] text-white">Free delivery on orders over {formatGHS(FREE_DELIVERY_THRESHOLD)} across Accra and Kumasi</div>
      <Header customerName={u?.name.split(" ")[0] ?? null} />
      {children}
      <Footer />
    </WishlistProvider>
  );
}