import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="wrap py-24 text-center">
        <p className="text-sm font-semibold text-navy">Error 404</p>
        <h1 className="mb-3 mt-1 text-3xl font-bold tracking-tight">We could not find that page</h1>
        <p className="mx-auto mb-7 max-w-md text-muted">The link may be wrong, or the product may have been removed.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn btn-navy hover:text-white">Go home</Link>
          <Link href="/products" className="btn btn-outline">Browse products</Link>
          <Link href="/contact" className="btn btn-outline">Contact us</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}