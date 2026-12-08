import Link from "next/link";
import { CATEGORIES, QUICK_LINKS } from "@/lib/categories";
import { CartBadge } from "./CartBadge";
import { MoreMenu } from "./MoreMenu";
import { WishlistCount } from "./WishlistButton";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`text-2xl font-bold tracking-tight text-navy hover:text-navy ${className}`}>
      Trade<span className="text-brand">Swift</span>
    </Link>
  );
}

export function Header({ minimal = false, customerName = null }: { minimal?: boolean; customerName?: string | null }) {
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
          <button type="submit" aria-label="Search" className="flex h-11 w-[52px] items-center justify-center rounded-r-control bg-navy hover:bg-navy-hover">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" />
            </svg>
          </button>
        </form>
        {!minimal && (
          <nav aria-label="Main" className="order-3 hidden gap-6 text-[15px] font-medium lg:flex">
            <Link href="/products?tag=Deal">Deals</Link>
            <Link href="/products?sort=new">New arrivals</Link>
            <Link href="/about">About us</Link>
            <Link href="/contact">Contact</Link>
          </nav>
        )}
        <div className="order-2 ml-auto flex items-center gap-1 md:order-4 md:ml-0">
          <Link href={customerName ? "/account" : "/account/login"} className="flex min-h-11 items-center gap-1.5 text-sm font-medium" aria-label={customerName ? `Account for ${customerName}` : "Log in or sign up"}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 20c1-4 4-6 8-6s7 2 8 6" /></svg>
            <span className="hidden xl:inline">{customerName ? `Hi, ${customerName}` : "Log in"}</span>
          </Link>
          <Link href="/wishlist" aria-label="Wishlist" title="Wishlist" className="relative flex h-11 w-11 items-center justify-center">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111827" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
            <WishlistCount />
          </Link>
          <CartBadge />
        </div>
      </div>
      {!minimal && (
        <div className="border-t border-[#F0F1F5]">
          {/* Desktop: five quick links plus a More menu. Phones: every category in one scrollable row. */}
          <nav aria-label="Categories" className="wrap hidden items-center gap-7 text-sm text-gray-700 lg:flex">
            <Link href="/#categories" className="flex min-h-11 items-center gap-2 font-semibold text-navy">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
              All categories
            </Link>
            {QUICK_LINKS.map((c) => (
              <Link key={c.slug} href={`/products?category=${c.slug}`} className="flex min-h-11 items-center">{c.name}</Link>
            ))}
            <MoreMenu items={CATEGORIES.filter((c) => !QUICK_LINKS.includes(c))} />
          </nav>
          <nav aria-label="Categories" className="wrap flex items-center gap-7 overflow-x-auto whitespace-nowrap text-sm text-gray-700 lg:hidden">
            <Link href="/#categories" className="flex min-h-11 items-center gap-2 font-semibold text-navy">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
              All categories
            </Link>
            {CATEGORIES.map((c) => (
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
