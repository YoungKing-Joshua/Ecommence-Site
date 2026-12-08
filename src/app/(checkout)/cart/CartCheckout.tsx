"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { checkPromo, placeOrderAction, refreshCart } from "@/app/actions";
import { useCart } from "@/components/CartProvider";
import { deliveryFor, FREE_DELIVERY_THRESHOLD, formatGHS, PAYMENT_METHODS } from "@/lib/money";

export type CheckoutCustomer = { name: string; email: string; phone: string; address: string } | null;

export function CartCheckout({ customer }: { customer: CheckoutCustomer }) {
  const router = useRouter();
  const cart = useCart();
  const { items, ready, subtotal, sync } = cart;
  const [method, setMethod] = useState<string>("momo");
  const [form, setForm] = useState({ name: customer?.name ?? "", phone: customer?.phone ?? "", address: customer?.address ?? "", email: customer?.email ?? "" });
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<{ code: string; discount: number } | null>(null);
  const [promoMsg, setPromoMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();

  // Correct stale prices/stock once the saved cart has loaded.
  const ids = items.map((i) => i.productId).join(",");
  useEffect(() => {
    if (!ready || !ids) return;
    refreshCart(ids.split(",").map(Number)).then(sync).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Discount depends on subtotal: recompute if the cart changes after a code was applied.
  useEffect(() => {
    if (!promo) return;
    checkPromo(promo.code, subtotal).then((r) => setPromo(r.ok ? { code: promo.code, discount: r.discount } : null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const discount = promo?.discount ?? 0;
  const delivery = deliveryFor(subtotal - discount);
  const total = subtotal - discount + delivery;
  const toFree = FREE_DELIVERY_THRESHOLD - (subtotal - discount);

  if (!ready) return <p className="text-muted" aria-live="polite">Loading your cart…</p>;

  if (items.length === 0) {
    return (
      <div className="card p-10 text-center">
        <p className="mb-5 text-lg">Your cart is empty.</p>
        <Link href="/products" className="btn btn-navy hover:text-white">Start shopping</Link>
      </div>
    );
  }

  function applyPromo() {
    checkPromo(promoInput, subtotal).then((r) => {
      setPromoMsg({ ok: r.ok, text: r.message });
      setPromo(r.ok ? { code: promoInput.trim().toUpperCase(), discount: r.discount } : null);
    });
  }

  function place() {
    setError("");
    start(async () => {
      const res = await placeOrderAction({
        ...form,
        paymentMethod: method,
        promoCode: promo?.code,
        lines: items.map((i) => ({ productId: i.productId, size: i.size, qty: i.qty })),
      });
      if (res.ok) {
        cart.clear();
        router.push(`/order/${res.ref}`);
      } else {
        setError(res.error);
        refreshCart(items.map((i) => i.productId)).then(sync).catch(() => {});
      }
    });
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="flex flex-wrap items-start gap-6">
      <div className="flex min-w-0 flex-[1_1_620px] flex-col gap-5">
        <section className="card" aria-label="Cart items">
          {items.map((it) => (
            <div key={`${it.productId}-${it.size}`} className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#F0F1F5] px-4 py-4 last:border-b-0 sm:px-5">
              <Link href={`/products/${it.slug}`} className="h-[88px] w-[88px] flex-none overflow-hidden rounded-control bg-tint">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {it.image && <img src={it.image} alt={it.name} className="block h-full w-full object-cover" />}
              </Link>
              <div className="min-w-0 flex-[1_1_140px]">
                <div className="text-base font-semibold">{it.name}</div>
                <div className="mt-0.5 text-[13px] text-muted">{it.size ? `Size ${it.size} · ` : ""}{formatGHS(it.price)} each</div>
                <button type="button" onClick={() => cart.remove(it.productId, it.size)} className="mt-1 flex min-h-11 items-center text-[13px] text-navy underline">Remove</button>
              </div>
              <div className="flex h-11 items-center rounded-control border border-gray-300">
                <button type="button" aria-label={`Decrease quantity of ${it.name}`} className="h-11 w-10 text-lg" onClick={() => cart.setQty(it.productId, it.size, it.qty - 1)}>-</button>
                <span className="min-w-7 text-center font-semibold">{it.qty}</span>
                <button type="button" aria-label={`Increase quantity of ${it.name}`} className="h-11 w-10 text-lg" disabled={it.qty >= it.stock} onClick={() => cart.setQty(it.productId, it.size, it.qty + 1)}>+</button>
              </div>
              <div className="ml-auto min-w-24 text-right text-[17px] font-bold text-navy">{formatGHS(it.price * it.qty)}</div>
            </div>
          ))}
        </section>

        <section id="delivery" className="card scroll-mt-4 p-6">
          <h2 className="mb-1 text-xl font-bold">Delivery details</h2>
          <p className="mb-4 text-sm text-muted">{customer ? "Signed in. Your saved details are filled in." : <>Checking out as a guest. <Link href="/account/login?next=/cart" className="text-navy underline">Log in</Link> to use your saved address.</>}</p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
            <div>
              <label htmlFor="n" className="mb-1.5 block text-sm font-medium">Full name</label>
              <input id="n" autoComplete="name" required placeholder="Ama Mensah" value={form.name} onChange={set("name")} className="field" />
            </div>
            <div>
              <label htmlFor="p" className="mb-1.5 block text-sm font-medium">Phone number</label>
              <input id="p" type="tel" autoComplete="tel" inputMode="tel" required placeholder="024 000 0000" value={form.phone} onChange={set("phone")} className="field" />
            </div>
            <div className="col-span-full">
              <label htmlFor="e" className="mb-1.5 block text-sm font-medium">Email <span className="font-normal text-muted">(optional, for your order confirmation)</span></label>
              <input id="e" type="email" autoComplete="email" placeholder="ama@example.com" value={form.email} onChange={set("email")} className="field" />
            </div>
            <div className="col-span-full">
              <label htmlFor="a" className="mb-1.5 block text-sm font-medium">Delivery address</label>
              <input id="a" autoComplete="street-address" required placeholder="House number, street, area" value={form.address} onChange={set("address")} className="field" />
            </div>
          </div>
        </section>

        <section className="card p-6">
          <h2 id="pay-h" className="mb-4 text-xl font-bold">Payment method</h2>
          <div role="radiogroup" aria-labelledby="pay-h" className="flex flex-col gap-3">
            {PAYMENT_METHODS.map((m) => {
              const on = method === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setMethod(m.id)}
                  className={`flex min-h-14 items-center gap-3.5 rounded-[10px] p-4 text-left text-[15px] ${on ? "border-2 border-navy bg-tint" : "border border-gray-300 bg-white"}`}
                >
                  <span className="flex h-5 w-5 flex-none items-center justify-center rounded-full border-2 border-navy">
                    <span className={`h-2.5 w-2.5 rounded-full ${on ? "bg-navy" : "bg-transparent"}`} />
                  </span>
                  <span><b className="block font-semibold">{m.name}</b><span className="text-[13px] text-muted">{m.text}</span></span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="card flex min-w-[280px] max-w-[400px] flex-[1_1_320px] flex-col gap-3.5 p-6" aria-label="Order summary">
        <h2 className="text-xl font-bold">Order summary</h2>
        <div className="flex justify-between text-[15px]"><span className="text-muted">Subtotal</span><span>{formatGHS(subtotal)}</span></div>
        {discount > 0 && <div className="flex justify-between text-[15px]"><span className="text-muted">Promo {promo?.code}</span><span className="text-green-700">-{formatGHS(discount)}</span></div>}
        <div className="flex justify-between text-[15px]"><span className="text-muted">Delivery</span><span>{delivery === 0 ? "Free" : formatGHS(delivery)}</span></div>
        {delivery > 0 && <p className="-mt-1.5 text-[13px] text-muted">Add {formatGHS(toFree)} more for free delivery.</p>}
        <div>
          <div className="flex gap-2">
            <label htmlFor="c" className="sr-only">Promo code</label>
            <input id="c" placeholder="Promo code" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} className="field min-w-0 flex-1" />
            <button type="button" onClick={applyPromo} className="btn btn-outline px-4">Apply</button>
          </div>
          {promoMsg && <p role="status" className={`mt-1.5 text-[13px] ${promoMsg.ok ? "text-green-700" : "text-red-700"}`}>{promoMsg.text}</p>}
        </div>
        <div className="flex justify-between border-t border-line pt-3.5 text-xl font-bold"><span>Total</span><span className="text-navy">{formatGHS(total)}</span></div>
        <button type="button" onClick={place} disabled={pending} className="btn btn-primary h-[52px] text-base">{pending ? "Placing order…" : "Place order"}</button>
        <div role="alert" className="min-h-5 text-sm text-red-700">{error}</div>
        <p role="note" className="rounded-control border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-900">Demo store. No real payments are taken.</p>
        <p className="text-[13px] leading-normal text-muted">You can return most items within 7 days.</p>
      </aside>
    </div>
  );
}
