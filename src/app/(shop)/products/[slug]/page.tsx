import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ProductBuyBox } from "@/components/ProductBuyBox";
import { ProductImage, Rating } from "@/components/ProductCard";
import { categoryName, isEnquiry } from "@/lib/categories";
import { discountPct } from "@/lib/badge";
import { FREE_DELIVERY_THRESHOLD, formatGHS } from "@/lib/money";
import { ProductGallery } from "@/components/ProductGallery";
import { getCustomer } from "@/lib/customer";
import { prisma } from "@/lib/db";
import { galleryOf, getProductBySlug, relatedProducts } from "@/lib/products";
import { ReviewForm } from "./ReviewForm";
import { EnquiryForm } from "./EnquiryForm";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await getProductBySlug((await params).slug);
  if (!p) return { title: "Product not found" };
  const img = p.image || p.photos[0]?.url;
  const desc = (p.description || `${p.name} at TradeSwift.`).slice(0, 160);
  return {
    title: p.name,
    description: desc,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { title: p.name, description: desc, type: "website", ...(img ? { images: [{ url: img, alt: p.imageAlt || p.name }] } : {}) },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getProductBySlug((await params).slug);
  if (!p) notFound();
  const [related, reviews, me] = await Promise.all([
    relatedProducts(p),
    prisma.review.findMany({ where: { productId: p.id }, orderBy: { id: "desc" }, take: 30, include: { user: { select: { name: true } } } }),
    getCustomer(),
  ]);
  const reviewed = me ? reviews.some((r) => r.userId === me.id) : false;
  const save = discountPct(p);
  const enquiry = isEnquiry(p);
  const stockLabel = enquiry ? "Sold by enquiry" : p.stock <= 0 ? "Sold out" : p.stock <= 5 ? `Only ${p.stock} left` : "In stock";

  return (
    <main className="wrap pb-16 pt-6">
      <nav aria-label="Breadcrumb" className="mb-4 text-[13px] text-muted">
        <Link href="/">Home</Link> / <Link href={`/products?category=${p.category}`}>{categoryName(p.category)}</Link> / {p.name}
      </nav>
      <div className="flex flex-wrap items-start gap-10">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-3">
          <ProductGallery photos={galleryOf(p)} />
        </div>

        <div className="flex min-w-0 flex-[1_1_400px] flex-col gap-[18px]">
          <div>
            {save > 0 ? <span className="text-[13px] font-semibold text-navy">Deal</span> : p.tag === "New" ? <span className="text-[13px] font-semibold text-navy">New arrival</span> : null}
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

          {isEnquiry(p) ? <EnquiryForm productId={p.id} productName={p.name} /> : <ProductBuyBox p={p} wishlist />}

          {!enquiry && <div className="grid gap-2.5 border-t border-line pt-4 text-sm text-gray-700">
            <div><b className="text-navy">Delivery:</b> 1 to 2 days in Accra, free over {formatGHS(FREE_DELIVERY_THRESHOLD)}</div>
            <div><b className="text-navy">Returns:</b> free within 7 days</div>
            <div><b className="text-navy">Payment:</b> card, mobile money or pay on delivery</div>
          </div>}
        </div>
      </div>

      <section className="mt-14" aria-labelledby="reviews-h">
        <h2 id="reviews-h" className="mb-5 text-2xl font-bold tracking-tight">Customer reviews</h2>
        <div className="flex flex-wrap items-start gap-6">
          <div className="min-w-0 flex-[1_1_420px]">
            {reviews.length === 0 ? <p className="card p-6 text-muted">No written reviews yet. Be the first.</p> : (
              <ul className="grid gap-3">
                {reviews.map((r) => (
                  <li key={r.id} className="card p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold">{r.user.name.split(" ")[0]} {r.user.name.split(" ")[1]?.[0] ? `${r.user.name.split(" ")[1][0]}.` : ""}</span>
                      <span className="text-sm text-muted">{r.createdAt.toISOString().slice(0, 10)}</span>
                    </div>
                    <div className="mt-1 text-navy" role="img" aria-label={`${r.rating} out of 5 stars`}>{"★".repeat(r.rating)}<span className="text-gray-300">{"★".repeat(5 - r.rating)}</span></div>
                    <p className="mt-2 whitespace-pre-wrap text-[15px] leading-relaxed text-gray-700">{r.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="min-w-0 flex-[1_1_320px]">
            {!me ? <div className="card p-5 text-sm">Want to share your thoughts? <Link href={`/account/login?next=/products/${p.slug}`} className="text-navy underline">Log in</Link> or <Link href={`/account/signup?next=/products/${p.slug}`} className="text-navy underline">create an account</Link> to write a review.</div>
              : reviewed ? <div className="card p-5 text-sm text-muted">You have already reviewed this product. Thank you!</div>
              : <ReviewForm productId={p.id} slug={p.slug} />}
          </div>
        </div>
      </section>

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
