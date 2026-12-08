"use client";

import { useState } from "react";

export type Photo = { url: string; alt: string };

/** Main photo plus thumbnails; the first photo is the product's main one. */
export function ProductGallery({ photos }: { photos: Photo[] }) {
  const [i, setI] = useState(0);
  if (!photos.length) {
    return <div className="flex h-[300px] items-center justify-center rounded-card border border-line bg-white text-sm text-muted sm:h-[520px]">No photo</div>;
  }
  const cur = photos[Math.min(i, photos.length - 1)];
  return (
    <>
      <div className="h-[300px] overflow-hidden rounded-card border border-line bg-white sm:h-[520px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={cur.url} alt={cur.alt} className="block h-full w-full object-contain" />
      </div>
      {photos.length > 1 && (
        <div className="flex flex-wrap gap-3">
          {photos.map((p, k) => (
            <button key={p.url + k} type="button" aria-label={`Show photo ${k + 1} of ${photos.length}`} aria-current={k === i} onClick={() => setI(k)}
              className={`h-[72px] w-[72px] overflow-hidden rounded-control bg-tint sm:h-[88px] sm:w-[88px] ${k === i ? "border-2 border-navy" : "border border-gray-300"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.url} alt="" className="block h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </>
  );
}