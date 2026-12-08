import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 bg-footer text-[#CBD5E1]">
      <div className="wrap grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-8 pb-7 pt-12 text-sm leading-loose">
        <div>
          <div className="mb-2 text-xl font-bold text-white">TradeSwift</div>
          <p className="leading-relaxed">Your go-to online store for a wide range of quality products.</p>
        </div>
        <div>
          <div className="font-semibold text-white">Shop</div>
          <div><Link href="/#categories" className="hover:text-white">Categories</Link></div>
          <div><Link href="/products?tag=Deal" className="hover:text-white">Deals</Link></div>
          <div><Link href="/products?sort=new" className="hover:text-white">New arrivals</Link></div>
        </div>
        <div>
          <div className="font-semibold text-white">Customer service</div>
          <div><Link href="/contact" className="hover:text-white">Help center</Link></div>
          <div><Link href="/track" className="hover:text-white">Order tracking</Link></div>
          <div><Link href="/delivery-and-returns#returns" className="hover:text-white">Returns</Link></div>
          <div><Link href="/delivery-and-returns#shipping" className="hover:text-white">Shipping info</Link></div>
          <div><Link href="/about" className="hover:text-white">About us</Link></div>
        </div>
        <div>
          <div className="font-semibold text-white">Follow us</div>
          <p>Social channels coming soon.</p>
        </div>
      </div>
      <div className="border-t border-[#334155] p-4 text-center text-[13px]">
        © {new Date().getFullYear()} TradeSwift. All rights reserved.
        <span aria-hidden="true"> · </span>
        <Link href="/admin" className="inline-flex min-h-11 items-center underline-offset-2 hover:text-white hover:underline">Staff login</Link>
      </div>
    </footer>
  );
}
