import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap py-24 text-center">
      <h1 className="mb-3 text-3xl font-bold">We could not find that page</h1>
      <p className="mb-6 text-muted">The product may have been removed or the link is wrong.</p>
      <Link href="/products" className="btn btn-navy hover:text-white">Browse products</Link>
    </main>
  );
}
