import Link from "next/link";
import { QUICK_LINKS } from "@/lib/categories";
import { CartBadge } from "./CartBadge";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`text-2xl font-bold tracking-tight text-navy hover:text-navy ${className}`}>
      Trade<span className="text-brand">Swift</span>
    </Link>
  );
}

export function Header({ minimal = false }: { minimal?: boolean }) {
  return (
    <header className="border-b border-line bg-white">
      <div className="wrap flex flex-wrap items-center gap-x-8 gap-y-3 py-4">
        <Logo className="order-1" />
        <form action="/products" className="order-3 flex min-w-0 basis-full md:order-2 md:basis-0 md:flex-[1_1_320px]" role="search">
          <label htmlFor="q" className="sr-only">Search products</label>
          <input
            id="q"
            name="q"
            placeholder="Search for products"
            className="h-11 min-w-0 flex-1 rounded-l-control border border-r-0 border-gray-300 px-4 text-[15px]"
          />
          <button type="submit" aria-label="Search" className="flex h-11 w-[52px] items-center justify-center rounded-r-control bg-navy hover:bg-navy-soft">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
        </form>
        {!minimal && (
          <nav aria-label="Main" className="order-3 hidden gap-6 text-[15px] font-medium lg:flex">
            <Link href="/products?tag=Deal">Deals</Link>
            <Link href="/products?sort=new">New arrivals</Link>
            <Link href="/#about">About us</Link>
            <Link href="/#contact">Contact</Link>
          </nav>
        )}
        <div className="order-2 ml-auto flex items-center gap-3 md:order-4 md:ml-0">
          <CartBadge />
        </div>
      </div>
      {!minimal && (
        <div className="border-t border-[#F0F1F5]">
          <nav aria-label="Categories" className="wrap flex items-center gap-7 overflow-x-auto whitespace-nowrap text-sm text-gray-700">
            <Link href="/#categories" className="flex min-h-11 items-center gap-2 font-semibold text-navy">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
              All categories
            </Link>
            {QUICK_LINKS.map((c) => (
              <Link key={c.slug} href={`/products?category=${c.slug}`} className="flex min-h-11 items-center">{c.name}</Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

export function CheckoutHeader() {
  return (
    <header className="border-b border-line bg-white">
      <div className="wrap flex flex-wrap items-center justify-between gap-4 py-4">
        <Logo />
        <ol className="flex items-center gap-2.5 text-sm text-muted" aria-label="Checkout steps">
          <li className="font-bold text-navy">1 Cart</li><li aria-hidden="true">›</li>
          <li className="font-bold text-navy">2 Delivery and payment</li><li aria-hidden="true">›</li>
          <li>3 Done</li>
        </ol>
        <Link href="/products" className="text-sm font-medium text-navy">Keep shopping</Link>
      </div>
    </header>
  );
}
