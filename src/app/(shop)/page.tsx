import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/categories";
import { categoryImage, getProductBySlug, trendingProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

const TILES = ["fashion", "electronics", "home-and-living", "automotive"];
const TRUST = [
  { title: "Fast delivery", text: "Same-day dispatch in Accra, tracked to your door." },
  { title: "Secure payment", text: "Pay by card or mobile money through a trusted gateway." },
  { title: "Easy returns", text: "Return most items within 7 days, no questions asked." },
  { title: "Real support", text: "Talk to a person on chat or phone, every day." },
];

export default async function Home() {
  const [trending, hero, tileImages] = await Promise.all([
    trendingProducts(6),
    getProductBySlug("everyday-low-top-trainers"),
    Promise.all(TILES.map((slug) => categoryImage(slug))),
  ]);
  return (
    <main>
      <section className="wrap mt-6">
        <div className="flex min-h-[400px] flex-wrap overflow-hidden rounded-2xl bg-navy">
          <div className="flex flex-[1_1_440px] flex-col justify-center gap-5 px-8 py-12 text-white sm:px-12 sm:py-14">
            <span className="text-[13px] font-semibold uppercase tracking-wider text-orange-300">New season deals</span>
            <h1 className="text-4xl font-bold leading-[1.1] tracking-tight sm:text-[46px]">Everything you need, delivered fast</h1>
            <p className="max-w-[440px] text-[17px] leading-relaxed text-[#C7CEF2]">Shop fashion, electronics, home and more from trusted sellers, with secure checkout and mobile money.</p>
            <div className="mt-2 flex flex-wrap gap-3">
              <Link href="/products?tag=Deal" className="btn btn-primary h-12 px-7 text-base hover:text-white">Shop deals</Link>
              <Link href="/products" className="btn h-12 border border-[#6B7BD6] px-7 text-base font-medium text-white hover:bg-navy-soft hover:text-white">Browse categories</Link>
            </div>
          </div>
          <div className="min-h-80 flex-[1_1_380px] bg-navy-soft">
            {hero?.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={hero.image} alt={hero.imageAlt} className="block h-full min-h-80 w-full object-cover" />
            )}
          </div>
        </div>
      </section>

      <section className="wrap mt-12">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="text-[26px] font-bold tracking-tight">Shop by category</h2>
          <Link href="/products" className="text-[15px] font-medium text-navy">View all</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))] sm:gap-4">
          {TILES.map((slug, i) => {
            const name = CATEGORIES.find((c) => c.slug === slug)!.name;
            const img = tileImages[i];
            return (
              <Link key={slug} href={`/products?category=${slug}`} className="relative block h-[150px] overflow-hidden sm:h-[220px] rounded-card bg-navy-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {img && <img src={img} alt="" className="block h-full w-full object-cover" />}
                <div className="absolute inset-x-0 bottom-0 bg-navy/75 px-3 pb-3 pt-8 text-sm font-semibold text-white sm:px-4 sm:pb-3.5 sm:pt-10 sm:text-base">{name}</div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="wrap mt-14">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="text-[26px] font-bold tracking-tight">Trending now</h2>
          <Link href="/products?sort=rating" className="text-[15px] font-medium text-navy">See more</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] sm:gap-5">
          {trending.map((p) => <ProductCard key={p.id} p={p} showCategory imageHeight="h-[150px] sm:h-[210px]" />)}
        </div>
      </section>

      <section className="wrap mt-14">
        <div className="card grid grid-cols-[repeat(auto-fit,minmax(230px,1fr))] gap-4 p-7">
          {TRUST.map((t) => (
            <div key={t.title} className="flex flex-col gap-1">
              <span className="text-base font-semibold text-navy">{t.title}</span>
              <span className="text-sm leading-normal text-muted">{t.text}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
