import Link from "next/link";
import { CATEGORIES, categoryName } from "@/lib/categories";
import { formatGHS } from "@/lib/money";
import { adminListProducts } from "@/lib/products";
import { LOW_STOCK } from "@/lib/stock";

type SP = { q?: string; category?: string; stock?: string; visibility?: string };

export default async function AdminProducts({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const products = await adminListProducts({
    q: sp.q?.trim() || undefined,
    category: CATEGORIES.some((c) => c.slug === sp.category) ? sp.category : undefined,
    stock: sp.stock === "low" || sp.stock === "out" ? sp.stock : undefined,
    visibility: sp.visibility === "visible" || sp.visibility === "hidden" ? sp.visibility : undefined,
  });
  const filtered = Boolean(sp.q || sp.category || sp.stock || sp.visibility);
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Products <span className="text-lg font-normal text-muted">({products.length})</span></h1>
        <Link href="/admin/products/new" className="btn btn-primary hover:text-white">Add product</Link>
      </div>
      <form className="card mb-4 flex flex-wrap items-end gap-3 p-4" role="search" aria-label="Filter products">
        <div className="min-w-[200px] flex-1"><label htmlFor="q" className="mb-1 block text-sm font-medium">Search</label><input id="q" name="q" defaultValue={sp.q} placeholder="Product name" className="field" /></div>
        <div><label htmlFor="category" className="mb-1 block text-sm font-medium">Category</label>
          <select id="category" name="category" defaultValue={sp.category ?? ""} className="field"><option value="">All</option>{CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}</select></div>
        <div><label htmlFor="stock" className="mb-1 block text-sm font-medium">Stock</label>
          <select id="stock" name="stock" defaultValue={sp.stock ?? ""} className="field"><option value="">All</option><option value="low">Low ({LOW_STOCK} or fewer)</option><option value="out">Sold out</option></select></div>
        <div><label htmlFor="visibility" className="mb-1 block text-sm font-medium">Visibility</label>
          <select id="visibility" name="visibility" defaultValue={sp.visibility ?? ""} className="field"><option value="">All</option><option value="visible">Live</option><option value="hidden">Hidden</option></select></div>
        <button className="btn btn-navy px-5">Filter</button>
        {filtered && <Link href="/admin/products" className="flex min-h-11 items-center text-sm text-navy underline">Clear</Link>}
      </form>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr><th className="p-3 font-medium">Product</th><th className="p-3 font-medium">Category</th><th className="p-3 font-medium">Price</th><th className="p-3 font-medium">Stock</th><th className="p-3 font-medium">Status</th><th className="p-3"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
            {products.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-muted">No products match.</td></tr>}
            {products.map((p) => (
              <tr key={p.id} className="border-b border-[#F0F1F5] last:border-b-0">
                <td className="p-3">
                  <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.image ? <img src={p.image} alt="" className="h-10 w-10 rounded-md object-cover" /> : <span className="h-10 w-10 rounded-md bg-tint" />}
                    <span className="font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="p-3">{categoryName(p.category)}</td>
                <td className="p-3">{formatGHS(p.price)}</td>
                <td className="p-3">
                  {p.stock <= 0 ? <span className="rounded bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-800">Sold out</span>
                    : p.stock <= LOW_STOCK ? <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900">Low: {p.stock}</span>
                    : p.stock}
                </td>
                <td className="p-3">{p.active ? "Live" : "Hidden"}</td>
                <td className="p-3 text-right"><Link href={`/admin/products/${p.id}`} className="inline-flex min-h-11 items-center font-medium text-navy underline">Edit</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}