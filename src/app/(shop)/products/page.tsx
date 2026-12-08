import Link from "next/link";
import type { Metadata } from "next";
import { FilterPanel } from "@/components/FilterPanel";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES, categoryName } from "@/lib/categories";
import { listProducts, PAGE_SIZE, type Sort } from "@/lib/products";

export const dynamic = "force-dynamic";
export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const sp = await searchParams;
  const cats = arr(sp.category).filter((c) => CATEGORIES.some((x) => x.slug === c));
  const q = one(sp.q)?.slice(0, 80);
  const title = q ? `Search: ${q}` : cats.length === 1 ? categoryName(cats[0]) : one(sp.tag) === "Deal" ? "Deals" : one(sp.sort) === "new" ? "New arrivals" : "All products";
  return {
    title,
    description: `Browse ${title.toLowerCase()} at TradeSwift. Filter by category, price and rating.`,
    // Filtered and searched views are not worth indexing; the clean category pages are.
    robots: q || cats.length > 1 || one(sp.min) || one(sp.max) || one(sp.rating) || one(sp.page) ? { index: false, follow: true } : undefined,
    alternates: { canonical: cats.length === 1 && !q ? `/products?category=${cats[0]}` : "/products" },
  };
}

type SP = Record<string, string | string[] | undefined>;
const arr = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const SORTS: { v: Sort; label: string }[] = [
  { v: "featured", label: "Featured" },
  { v: "new", label: "Newest" },
  { v: "price-asc", label: "Price: low to high" },
  { v: "price-desc", label: "Price: high to low" },
  { v: "rating", label: "Top rated" },
];

export default async function ProductsPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const categories = arr(sp.category).filter((c) => CATEGORIES.some((x) => x.slug === c));
  const q = one(sp.q)?.slice(0, 80);
  const tag = one(sp.tag) === "Deal" || one(sp.tag) === "New" ? one(sp.tag) : undefined;
  const minRating = Number(one(sp.rating)) || undefined;
  const toPesewas = (v?: string) => (v && Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.round(Number(v) * 100) : undefined);
  const min = toPesewas(one(sp.min));
  const max = toPesewas(one(sp.max));
  const sort = SORTS.some((s) => s.v === one(sp.sort)) ? (one(sp.sort) as Sort) : "featured";
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const { items, total, pages, page: cur } = await listProducts({ q, categories, min, max, minRating, tag, sort, page });

  const title = q ? `Results for "${q}"` : categories.length === 1 ? categoryName(categories[0]) : tag === "Deal" ? "Deals" : sort === "new" ? "New arrivals" : "All products";

  const href = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const base: Record<string, string | undefined> = { q, tag, rating: minRating ? String(minRating) : undefined, min: one(sp.min), max: one(sp.max), sort: sort === "featured" ? undefined : sort };
    for (const [k, v] of Object.entries({ ...base, ...over })) if (v) p.set(k, v);
    categories.forEach((c) => p.append("category", c));
    const s = p.toString();
    return `/products${s ? `?${s}` : ""}`;
  };

  const from = total === 0 ? 0 : (cur - 1) * PAGE_SIZE + 1;
  const to = Math.min(total, cur * PAGE_SIZE);

  return (
    <main className="wrap pb-16 pt-6">
      <nav aria-label="Breadcrumb" className="mb-3 text-[13px] text-muted">
        <Link href="/">Home</Link> / {categories.length === 1 ? <><Link href="/products">Products</Link> / {categoryName(categories[0])}</> : "Products"}
      </nav>
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <form className="flex items-center gap-2.5 text-sm" action="/products">
          {/* keep current filters when sorting */}
          {q && <input type="hidden" name="q" value={q} />}
          {tag && <input type="hidden" name="tag" value={tag} />}
          {categories.map((c) => <input key={c} type="hidden" name="category" value={c} />)}
          {minRating && <input type="hidden" name="rating" value={minRating} />}
          {one(sp.min) && <input type="hidden" name="min" value={one(sp.min)} />}
          {one(sp.max) && <input type="hidden" name="max" value={one(sp.max)} />}
          <label htmlFor="sort" className="text-muted">Sort by</label>
          <select id="sort" name="sort" defaultValue={sort} className="h-11 rounded-control border border-gray-300 bg-white px-3 text-sm">
            {SORTS.map((s) => <option key={s.v} value={s.v}>{s.label}</option>)}
          </select>
          <button className="btn btn-outline h-11 px-4 text-sm">Sort</button>
        </form>
      </div>

      <div className="flex flex-wrap items-start gap-6">
        <FilterPanel activeCount={categories.length + (min != null || max != null ? 1 : 0) + (minRating ? 1 : 0)}>
        <form action="/products" className="card flex flex-col gap-[22px] p-5">
          {q && <input type="hidden" name="q" value={q} />}
          {tag && <input type="hidden" name="tag" value={tag} />}
          {sort !== "featured" && <input type="hidden" name="sort" value={sort} />}
          <fieldset>
            <legend className="mb-2.5 text-[15px] font-semibold">Category</legend>
            {CATEGORIES.map((c) => (
              <label key={c.slug} className="flex min-h-11 items-center gap-2.5 text-sm">
                <input type="checkbox" name="category" value={c.slug} defaultChecked={categories.includes(c.slug)} className="h-[18px] w-[18px] accent-navy" />
                {c.name}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend className="mb-2.5 text-[15px] font-semibold">Price range (GHS)</legend>
            <div className="flex items-center gap-2">
              <input name="min" type="number" min="0" inputMode="numeric" aria-label="Minimum price" placeholder="Min" defaultValue={one(sp.min)} className="field !w-20 !px-2.5" />
              <span>to</span>
              <input name="max" type="number" min="0" inputMode="numeric" aria-label="Maximum price" placeholder="Max" defaultValue={one(sp.max)} className="field !w-20 !px-2.5" />
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2.5 text-[15px] font-semibold">Rating</legend>
            {[["4.5", "4.5 and above"], ["4", "4.0 and above"]].map(([v, label]) => (
              <label key={v} className="flex min-h-11 items-center gap-2.5 text-sm">
                <input type="radio" name="rating" value={v} defaultChecked={String(minRating) === v} className="h-[18px] w-[18px] accent-navy" />
                {label}
              </label>
            ))}
            <label className="flex min-h-11 items-center gap-2.5 text-sm">
              <input type="radio" name="rating" value="" defaultChecked={!minRating} className="h-[18px] w-[18px] accent-navy" />
              Any rating
            </label>
          </fieldset>
          <button className="btn btn-navy w-full">Apply filters</button>
          <Link href="/products" className="-mt-3 flex min-h-11 items-center justify-center text-sm text-navy underline">Clear all</Link>
        </form>
        </FilterPanel>

        <section className="min-w-0 flex-[1_1_600px]" aria-live="polite">
          <div className="mb-3.5 text-sm text-muted">{total === 0 ? "No products found" : `Showing ${from}-${to} of ${total} products`}</div>
          {total === 0 ? (
            <div className="card p-8 text-center">
              <p className="mb-4">Nothing matches those filters.</p>
              <Link href="/products" className="btn btn-navy">Clear filters</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] sm:gap-5">
              {items.map((p) => <ProductCard key={p.id} p={p} />)}
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Pagination" className="mt-8 flex flex-wrap justify-center gap-2 text-sm">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <Link
                  key={n}
                  href={href({ page: n === 1 ? undefined : String(n) })}
                  aria-current={n === cur ? "page" : undefined}
                  className={`flex h-11 w-11 items-center justify-center rounded-control font-medium ${n === cur ? "bg-navy font-semibold text-white hover:text-white" : "border border-gray-300 bg-white"}`}
                >
                  {n}
                </Link>
              ))}
              {cur < pages && <Link href={href({ page: String(cur + 1) })} className="flex h-11 items-center rounded-control border border-gray-300 bg-white px-4">Next</Link>}
            </nav>
          )}
        </section>
      </div>
    </main>
  );
}
