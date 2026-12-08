"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export type Arrival = { slug: string; name: string; price: string; image: string; alt: string };

const Chevron = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

const ARROW = "flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 bg-white hover:bg-tint disabled:opacity-40";

/** Sliding row of navy-strip cards. Scrolls natively (swipe on touch) and the arrows step one card. */
export function NewArrivals({ items }: { items: Arrival[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const update = () => {
    const el = ref.current;
    if (el) setEdge({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [items.length]);

  const step = (dir: 1 | -1) => ref.current?.scrollBy({ left: dir * 296, behavior: "smooth" });

  return (
    <section className="wrap mt-14" aria-labelledby="new-arrivals">
      <div className="mb-5 flex items-center justify-between">
        <h2 id="new-arrivals" className="text-[26px] font-bold tracking-tight">New arrivals</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => step(-1)} disabled={edge.start} aria-label="Previous products" className={ARROW}><Chevron d="M15 5l-7 7 7 7" /></button>
          <button type="button" onClick={() => step(1)} disabled={edge.end} aria-label="Next products" className={ARROW}><Chevron d="M9 5l7 7-7 7" /></button>
        </div>
      </div>
      <div ref={ref} onScroll={update} className="flex snap-x gap-5 overflow-x-auto scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((a) => (
          <Link key={a.slug} href={`/products/${a.slug}`} className="block w-[276px] flex-none snap-start overflow-hidden rounded-card bg-navy-soft text-white hover:text-white">
            <div className="relative h-[190px] bg-tint">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {a.image && <img src={a.image} alt={a.alt} loading="lazy" className="block h-full w-full object-cover" />}
              <span className="absolute left-2.5 top-2.5 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-navy">New</span>
            </div>
            <div className="flex items-center justify-between gap-3 px-4 pb-4 pt-3.5">
              <span className="text-[15px] font-semibold leading-snug text-white">{a.name}</span>
              <span className="whitespace-nowrap text-base font-bold text-blue-pale">{a.price}</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
