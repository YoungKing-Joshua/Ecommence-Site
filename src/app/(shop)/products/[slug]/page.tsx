import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductBuyBox } from "@/components/ProductBuyBox";
import { ProductImage, Rating } from "@/components/ProductCard";
import { categoryName } from "@/lib/categories";
import { discountPct } from "@/lib/badge";
import { formatGHS } from "@/lib/money";
import { getProductBySlug, relatedProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  return { title: p?.name ?? "Product not found", description: p?.description };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const related = await relatedProducts(p);
  const save = discountPct(p);
  const stockLabel = p.stock <= 0 ? "Sold out" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock";

  return (
    <main className="wrap pb-16 pt-6">
      <nav aria-label="Breadcrumb" className="mb-4 text-[13px] text-muted">
        <Link href="/">Home</Link> / <Link href={`/products?category=${p.category}`}>{categoryName(p.category)}</Link> / {p.name}
      </nav>
      <div className="flex flex-wrap items-start gap-10">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-3">
          <div className="h-[300px] overflow-hidden rounded-card border border-line bg-white sm:h-[520px]"><ProductImage p={p} contain /></div>
        </div>

        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-[18px]">
          <div>
            {save > 0 ? <span className="text-[13px] font-semibold text-accent">Deal</span> : p.tag === "New" ? <span className="text-[13px] font-semibold text-accent">New arrival</span> : null}
            <h1 className="mb-1.5 mt-1 text-[32px] font-bold leading-tight tracking-tight">{p.name}</h1>
            <div className="text-sm text-muted"><Rating p={p} /> · {stockLabel}</div>
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-[32px] font-bold text-navy">{formatGHS(p.price)}</span>
            {save > 0 && (
              <>
                <span className="text-base text-muted line-through">{formatGHS(p.compareAt!)}</span>
                <span className="rounded-md bg-orange-100 px-2.5 py-0.5 text-[13px] font-semibold text-orange-900">Save {save}%</span>
              </>
            )}
          </div>
          <p className="text-[15px] leading-relaxed text-gray-700">{p.description}</p>

          <ProductBuyBox p={p} />

          <div className="grid gap-2.5 border-t border-line pt-4 text-sm text-gray-700">
            <div><b className="text-navy">Delivery:</b> 1 to 2 days in Accra, free over GHS 500</div>
            <div><b className="text-navy">Returns:</b> free within 7 days</div>
            <div><b className="text-navy">Payment:</b> card, mobile money or pay on delivery</div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-2xl font-bold tracking-tight">You may also like</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] sm:gap-5">
            {related.map((r) => (
              <Link key={r.id} href={`/products/${r.slug}`} className="card block overflow-hidden text-ink">
                <div className="h-[130px] bg-tint sm:h-[180px]"><ProductImage p={r} /></div>
                <div className="px-4 py-3.5">
                  <div className="text-[15px] font-semibold">{r.name}</div>
                  <div className="mt-1.5 text-[17px] font-bold text-navy">{formatGHS(r.price)}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
