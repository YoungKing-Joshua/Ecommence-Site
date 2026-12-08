import Link from "next/link";

export function Footer() {
  return (
    <footer id="contact" className="mt-16 bg-navy text-[#C7CEF2]">
      <div className="wrap grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-8 pb-7 pt-12 text-sm leading-loose">
        <div>
          <div className="mb-2 text-xl font-bold text-white">TradeSwift</div>
          <p className="leading-relaxed">Your go-to online store for a wide range of quality products.</p>
        </div>
        <div>
          <div className="font-semibold text-white">Shop</div>
          <div><Link href="/products" className="hover:text-white">Categories</Link></div>
          <div><Link href="/products?tag=Deal" className="hover:text-white">Deals</Link></div>
          <div><Link href="/products?sort=new" className="hover:text-white">New arrivals</Link></div>
        </div>
        <div>
          <div className="font-semibold text-white">Customer service</div>
          <div>Help center</div><div>Order tracking</div><div>Returns</div><div>Shipping info</div>
        </div>
        <div>
          <div className="font-semibold text-white">Follow us</div>
          <div>Facebook</div><div>Instagram</div><div>X</div>
        </div>
      </div>
      <div className="border-t border-[#2B3B8F] p-4 text-center text-[13px]">© {new Date().getFullYear()} TradeSwift. All rights reserved.</div>
    </footer>
  );
}
