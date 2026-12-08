import Link from "next/link";
import { categoryName } from "@/lib/categories";
import { formatGHS } from "@/lib/money";
import { adminListProducts } from "@/lib/products";

export default async function AdminProducts() {
  const products = await adminListProducts();
  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-bold tracking-tight">Products <span className="text-lg font-normal text-muted">({products.length})</span></h1>
        <Link href="/admin/products/new" className="btn btn-primary hover:text-white">Add product</Link>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-muted">
            <tr><th className="p-3 font-medium">Product</th><th className="p-3 font-medium">Category</th><th className="p-3 font-medium">Price</th><th className="p-3 font-medium">Stock</th><th className="p-3 font-medium">Status</th><th className="p-3"><span className="sr-only">Actions</span></th></tr>
          </thead>
          <tbody>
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
                <td className={`p-3 ${p.stock <= 3 ? "font-semibold text-red-700" : ""}`}>{p.stock}</td>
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
