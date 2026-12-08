import Link from "next/link";

// Placeholder destinations: point these at the real brand pages before launch.
const SOCIAL = [
  {
    name: "Facebook",
    href: "https://www.facebook.com",
    icon: <path d="M14 8.5V6.8c0-.8.2-1.3 1.4-1.3H17V2.6C16.7 2.5 15.8 2.4 14.8 2.4 12.5 2.4 11 3.8 11 6.3v2.2H8.5v3.1H11v9h3v-9h2.5l.4-3.1H14z" fill="currentColor" stroke="none" />,
  },
  {
    name: "Instagram",
    href: "https://www.instagram.com",
    icon: (
      <>
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
      </>
    ),
  },
  {
    name: "X",
    href: "https://x.com",
    icon: <path d="M4 4l16 16M20 4L4 20" strokeWidth="2.2" />,
  },
];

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
          <ul className="mt-2 flex gap-3">
            {SOCIAL.map((s) => (
              <li key={s.name}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`TradeSwift on ${s.name}`}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-[#334155] text-[#CBD5E1] transition-colors hover:border-white hover:bg-white/10 hover:text-white"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{s.icon}</svg>
                </a>
              </li>
            ))}
          </ul>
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
