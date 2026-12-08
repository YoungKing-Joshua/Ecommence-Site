"use client";

import { useState } from "react";

/** Filters stay open on desktop; on small screens they sit behind a toggle so products come first. */
export function FilterPanel({ children, activeCount }: { children: React.ReactNode; activeCount: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="w-full lg:w-auto lg:flex-[0_0_240px]">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen((o) => !o)}
        className="btn btn-outline mb-3 w-full lg:hidden"
      >
        {open ? "Hide filters" : `Filters${activeCount ? ` (${activeCount})` : ""}`}
      </button>
      <div id="filters" className={`${open ? "block" : "hidden"} lg:block`}>{children}</div>
    </div>
  );
}
