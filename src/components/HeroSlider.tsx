"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type Slide = { img: string; alt: string; kicker: string; title: string; text: string; cta: string; href: string };

const Chevron = ({ d }: { d: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-navy)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

/** Full-width hero: auto-advances every 5.5s, pauses on hover/focus, arrows and dots. */
export function HeroSlider({ slides }: { slides: Slide[] }) {
  const n = slides.length;
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const go = (k: number) => setI(((k % n) + n) % n);

  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((c) => (c + 1) % n), 5500);
    return () => clearInterval(t);
  }, [held, n]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured offers"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className="group relative h-[460px] w-full overflow-hidden bg-gray-800 sm:h-[500px]"
    >
      <div className="flex h-full transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ width: `${n * 100}%`, transform: `translateX(-${(100 / n) * i}%)` }}>
        {slides.map((s, k) => (
          <div key={s.img} className="relative h-full flex-none" style={{ width: `${100 / n}%` }} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`} aria-hidden={k !== i}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.img} alt={s.alt} loading={k === 0 ? "eager" : "lazy"} className="absolute inset-0 block h-full w-full object-cover" />
            <div className="absolute inset-0 bg-slate-900/50" />
            <div className="relative mx-auto flex h-full max-w-[1200px] flex-col justify-center gap-4 pb-8 text-white px-14 sm:px-[72px]">
              <span className="text-[13px] font-semibold uppercase tracking-wider text-gray-200">{s.kicker}</span>
              <h1 className="max-w-[560px] text-[34px] font-bold leading-[1.1] tracking-tight sm:text-5xl">{s.title}</h1>
              <p className="max-w-[480px] text-base leading-relaxed text-gray-200 sm:text-[17px]">{s.text}</p>
              <div>
                <Link href={s.href} tabIndex={k === i ? 0 : -1} className="btn h-12 bg-white px-7 text-base text-navy hover:bg-tint hover:text-navy">{s.cta}</Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => go(i - 1)} aria-label="Previous slide" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 opacity-0 transition-opacity duration-200 hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden sm:left-4"><Chevron d="M15 5l-7 7 7 7" /></button>
      <button type="button" onClick={() => go(i + 1)} aria-label="Next slide" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 opacity-0 transition-opacity duration-200 hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden sm:right-4"><Chevron d="M9 5l7 7-7 7" /></button>
      <div className="absolute inset-x-0 bottom-1 flex justify-center">
        {slides.map((s, k) => (
          <button key={s.img} type="button" onClick={() => go(k)} aria-label={`Go to slide ${k + 1}`} aria-current={k === i} className="flex h-11 w-8 items-center justify-center">
            <span className={`block h-2 rounded bg-white transition-all duration-300 ${k === i ? "w-7" : "w-2 opacity-55"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
