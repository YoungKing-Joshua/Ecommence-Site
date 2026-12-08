import Link from "next/link";
import { EMPTY, ProductForm } from "../ProductForm";

export default function NewProduct() {
  return (
    <>
      <Link href="/admin/products" className="text-sm text-navy underline">← Products</Link>
      <h1 className="mb-5 mt-2 text-3xl font-bold tracking-tight">Add product</h1>
      <ProductForm p={EMPTY} />
    </>
  );
}
