"use client";

import { useActionState } from "react";
import { saveProductAction } from "../../actions";
import { CATEGORIES } from "@/lib/categories";

export type FormProduct = {
  id: number | null; name: string; category: string; description: string; price: string; compareAt: string;
  tag: string; sizes: string; stock: string; image: string; imageAlt: string; active: boolean;
};

export const EMPTY: FormProduct = {
  id: null, name: "", category: "fashion", description: "", price: "", compareAt: "", tag: "", sizes: "", stock: "10", image: "", imageAlt: "", active: true,
};

export function ProductForm({ p, onDelete }: { p: FormProduct; onDelete?: () => Promise<void> }) {
  const [state, action, pending] = useActionState(saveProductAction.bind(null, p.id), undefined);
  return (
    <>
      <form action={action} className="card grid max-w-[760px] gap-4 p-6">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium">Name</label>
          <input id="name" name="name" required defaultValue={p.name} className="field" />
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4">
          <div>
            <label htmlFor="category" className="mb-1.5 block text-sm font-medium">Category</label>
            <select id="category" name="category" defaultValue={p.category} className="field">
              {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="tag" className="mb-1.5 block text-sm font-medium">Badge (discounts get a "Save %" badge automatically)</label>
            <select id="tag" name="tag" defaultValue={p.tag} className="field">
              <option value="">None</option><option>New</option>
            </select>
          </div>
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-4">
          <div>
            <label htmlFor="price" className="mb-1.5 block text-sm font-medium">Price (GHS)</label>
            <input id="price" name="price" type="number" step="0.01" min="0.01" required defaultValue={p.price} className="field" />
          </div>
          <div>
            <label htmlFor="compareAt" className="mb-1.5 block text-sm font-medium">Old price (optional)</label>
            <input id="compareAt" name="compareAt" type="number" step="0.01" min="0" defaultValue={p.compareAt} className="field" />
          </div>
          <div>
            <label htmlFor="stock" className="mb-1.5 block text-sm font-medium">Stock</label>
            <input id="stock" name="stock" type="number" step="1" min="0" required defaultValue={p.stock} className="field" />
          </div>
        </div>
        <div>
          <label htmlFor="sizes" className="mb-1.5 block text-sm font-medium">Sizes (comma separated, leave empty if none)</label>
          <input id="sizes" name="sizes" placeholder="S, M, L, XL" defaultValue={p.sizes} className="field" />
        </div>
        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium">Description</label>
          <textarea id="description" name="description" rows={4} defaultValue={p.description} className="field !h-auto py-3" />
        </div>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
          <div>
            <label htmlFor="image" className="mb-1.5 block text-sm font-medium">Image path or https URL</label>
            <input id="image" name="image" placeholder="/images/products/my-product.jpg" defaultValue={p.image} className="field" />
          </div>
          <div>
            <label htmlFor="imageAlt" className="mb-1.5 block text-sm font-medium">Image description (alt text)</label>
            <input id="imageAlt" name="imageAlt" defaultValue={p.imageAlt} className="field" />
          </div>
        </div>
        <label className="flex min-h-11 items-center gap-2.5 text-sm">
          <input type="checkbox" name="active" defaultChecked={p.active} className="h-[18px] w-[18px] accent-navy" /> Visible in the store
        </label>
        <div role="alert" className="min-h-5 text-sm text-red-700">{state?.error}</div>
        <div><button disabled={pending} className="btn btn-navy">{pending ? "Saving…" : p.id ? "Save changes" : "Create product"}</button></div>
      </form>
      {onDelete && (
        <form action={onDelete} className="mt-4">
          <button className="btn border border-red-700 bg-white text-red-700 hover:bg-red-50">Delete product</button>
        </form>
      )}
    </>
  );
}
