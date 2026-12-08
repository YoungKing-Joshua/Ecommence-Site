import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="bg-navy px-4 py-2.5 text-center text-[13px] text-white">Free delivery on orders over GHS 500 across Accra and Kumasi</div>
      <Header />
      {children}
      <Footer />
    </>
  );
}
