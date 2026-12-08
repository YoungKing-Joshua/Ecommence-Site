import Link from "next/link";
import { CategoryIcon } from "@/components/CategoryIcon";
import { HeroSlider, type Slide } from "@/components/HeroSlider";
import { NewArrivals } from "@/components/NewArrivals";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/categories";
import { formatGHS } from "@/lib/money";
import { newArrivals, trendingProducts } from "@/lib/products";

export const dynamic = "force-dynamic";

// Slide copy and photos come from the design; each CTA opens the matching category.
const SLIDES: Slide[] = [
  { img: "/images/hero/hero1.jpg", alt: "Black sneakers on a bench", kicker: "Fashion", title: "Fresh kicks for every day", text: "New trainers and sneakers at everyday prices.", cta: "Shop fashion", href: "/products?category=fashion" },
  { img: "/images/hero/hero2.jpg", alt: "Black leather corner sofa in a living room", kicker: "Home and living", title: "Make your space feel finished", text: "Sofas, cooling and decor delivered to your door.", cta: "Shop home", href: "/products?category=home-and-living" },
  { img: "/images/hero/hero3.jpg", alt: "Laptop and phone on a desk", kicker: "Electronics", title: "Tech deals this week", text: "Laptops, phones and accessories at lower prices.", cta: "Shop electronics", href: "/products?category=electronics" },
  { img: "/images/hero/hero4.jpg", alt: "Face cream jar on a blue background", kicker: "Beauty and health", title: "Care that fits your routine", text: "Skincare and wellness picks from trusted sellers.", cta: "Shop beauty", href: "/products?category=beauty-and-health" },
];
const TRUST = [
  { title: "Fast delivery", text: "Same-day dispatch in Accra, tracked to your door." },
  { title: "Secure payment", text: "Pay by card or mobile money through a trusted gateway." },
  { title: "Easy returns", text: "Return most items within 7 days, no questions asked." },
  { title: "Real support", text: "Talk to a person on chat or phone, every day." },
];

export default async function Home() {
  const [trending, arrivals] = await Promise.all([trendingProducts(8), newArrivals(8)]);
  return (
    <main>
      <HeroSlider slides={SLIDES} />

      <section id="categories" className="wrap mt-12 scroll-mt-4">
        <h2 className="mb-5 text-[26px] font-bold tracking-tight">Shop by category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="flex min-h-[60px] items-center gap-3 rounded-[14px] bg-navy-soft px-4 py-3 text-sm font-semibold leading-tight text-white hover:bg-navy hover:text-white sm:px-[18px] sm:text-[15px]">
              <CategoryIcon slug={c.slug} />
              <span>{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap mt-14">
        <div className="mb-5 flex items-baseline justify-between">
          <h2 className="text-[26px] font-bold tracking-tight">Trending now</h2>
          <Link href="/products?sort=rating" className="text-[15px] font-medium text-navy">See more</Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {trending.map((p) => <ProductCard key={p.id} p={p} showCategory imageHeight="h-[150px] sm:h-[210px]" />)}
        </div>
      </section>

      <NewArrivals items={arrivals.map((p) => ({ slug: p.slug, name: p.name, price: formatGHS(p.price), image: p.image, alt: p.imageAlt }))} />

      <section id="about" className="wrap mt-14 scroll-mt-4">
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