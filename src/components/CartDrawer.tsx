"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { refreshCart } from "@/app/actions";
import { useCart } from "./CartProvider";
import { DELIVERY_FEE, FREE_DELIVERY_THRESHOLD, formatGHS } from "@/lib/money";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Slide-in cart. Overlay click or Escape closes it, Tab stays inside, focus returns to what opened it. */
export function CartDrawer() {
  const cart = useCart();
  const { drawerOpen: open, closeDrawer: close, items, subtotal, ready, sync } = cart;
  const panel = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const path = usePathname();

  // Navigating anywhere closes the drawer.
  useEffect(() => { close(); }, [path, close]);

  const ids = items.map((i) => i.productId).join(",");
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const scrollY = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();
    if (ids) refreshCart(ids.split(",").map(Number)).then(sync).catch(() => {}); // show current prices and stock

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const f = Array.from(panel.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!panel.current.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = scrollY;
      opener?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
  const free = subtotal >= FREE_DELIVERY_THRESHOLD;

  return (
    <>
      <div
        onClick={close}
        aria-hidden="true"
        className={`fixed inset-0 z-50 bg-slate-900/60 transition-opacity duration-200 motion-reduce:transition-none ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Your cart"
        inert={!open}
        className={`fixed right-0 top-0 z-50 flex h-dvh w-full flex-col bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none sm:w-[400px] ${open ? "visible translate-x-0" : "invisible translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="text-xl font-bold">Your cart{ready && cart.count > 0 ? <span className="ml-2 text-base font-normal text-muted">({cart.count})</span> : null}</h2>
          <button ref={closeBtn} type="button" onClick={close} aria-label="Close cart" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-tint">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="text-lg font-semibold">Your cart is empty</p>
            <p className="text-sm text-muted">Add something you like and it will show up here.</p>
            <button type="button" onClick={close} className="btn btn-navy">Continue shopping</button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-[#F0F1F5] overflow-y-auto px-5">
              {items.map((it) => (
                <li key={`${it.productId}-${it.size}`} className="flex gap-3 py-4">
                  <Link href={`/products/${it.slug}`} className="h-16 w-16 flex-none overflow-hidden rounded-control bg-tint" aria-label={it.name}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {it.image && <img src={it.image} alt="" className="block h-full w-full object-cover" />}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${it.slug}`} className="block text-[15px] font-semibold leading-snug text-ink">{it.name}</Link>
                    {it.size && <div className="text-[13px] text-muted">Size {it.size}</div>}
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div className="flex h-11 items-center rounded-control border border-gray-300">
                        <button type="button" aria-label={`Decrease quantity of ${it.name}`} className="h-11 w-10 text-lg" onClick={() => cart.setQty(it.productId, it.size, it.qty - 1)} disabled={it.qty <= 1}>-</button>
                        <span className="min-w-7 text-center font-semibold" aria-live="polite">{it.qty}</span>
                        <button type="button" aria-label={`Increase quantity of ${it.name}`} className="h-11 w-10 text-lg" onClick={() => cart.setQty(it.productId, it.size, it.qty + 1)} disabled={it.qty >= it.stock}>+</button>
                      </div>
                      <span className="font-bold text-navy">{formatGHS(it.price * it.qty)}</span>
                    </div>
                    <button type="button" onClick={() => cart.remove(it.productId, it.size)} className="flex min-h-11 items-center text-[13px] text-navy underline">Remove</button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-line px-5 pb-5 pt-4">
              <div className="flex justify-between text-base"><span className="text-muted">Subtotal</span><span className="font-bold">{formatGHS(subtotal)}</span></div>
              <div className="mt-3" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progress to free delivery">
                <div className="h-2 overflow-hidden rounded-full bg-tint"><div className="h-full rounded-full bg-navy transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} /></div>
              </div>
              <p className="mb-4 mt-2 text-[13px] text-muted">
                {free ? "You have free delivery." : <>Add {formatGHS(FREE_DELIVERY_THRESHOLD - subtotal)} more for free delivery. Otherwise delivery is {formatGHS(DELIVERY_FEE)}.</>}
              </p>
              <Link href="/cart#delivery" onClick={close} className="btn btn-primary h-[52px] w-full text-base">Checkout</Link>
              <Link href="/cart" onClick={close} className="mt-1 flex min-h-11 items-center justify-center text-sm font-medium text-navy underline">View full cart</Link>
            </div>
          </>
        )}
      </div>
    </>
  );
}