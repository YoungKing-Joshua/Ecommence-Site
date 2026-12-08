import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProductAction } from "../../../actions";
import { getAdminProduct } from "@/lib/products";
import { ProductForm } from "../ProductForm";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  const p = Number.isInteger(id) ? await getAdminProduct(id) : null;
  if (!p) notFound();
  return (
    <>
      <Link href="/admin/products" className="text-sm text-navy underline">← Products</Link>
      <h1 className="mb-5 mt-2 text-3xl font-bold tracking-tight">Edit product</h1>
      <ProductForm
        p={{
          id: p.id, name: p.name, category: p.category, description: p.description,
          price: String(p.price / 100), compareAt: p.compareAt ? String(p.compareAt / 100) : "",
          tag: p.tag ?? "", sizes: p.sizes.join(", "), stock: String(p.stock),
          photos: [...(p.image ? [p.image] : []), ...p.photos.map((x) => x.url)], imageAlt: p.imageAlt, active: p.active,
        }}
        onDelete={deleteProductAction.bind(null, p.id)}
      />
    </>
  );
}
