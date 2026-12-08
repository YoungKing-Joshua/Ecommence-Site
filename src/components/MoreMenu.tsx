"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Category } from "@/lib/categories";

/** "More" dropdown for the categories that do not fit the header bar. Escape or an outside click closes it. */
export function MoreMenu({ items }: { items: Category[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button type="button" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)} className="flex min-h-11 items-center gap-1 hover:text-navy-hover">
        More
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul className="absolute left-0 top-full z-30 min-w-[220px] rounded-card border border-line bg-white py-1 shadow-lg">
          {items.map((c) => (
            <li key={c.slug}><Link href={`/products?category=${c.slug}`} onClick={() => setOpen(false)} className="flex min-h-11 items-center px-4 text-sm text-gray-700 hover:bg-tint">{c.name}</Link></li>
          ))}
        </ul>
      )}
    </div>
  );
}