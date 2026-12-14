import type { Metadata } from "next";
import { ProductGrid } from "@/components/product-card";
import { SortLinks } from "@/components/sort-links";
import { getProducts } from "@/lib/shopify";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; sort?: string }> }) {
  const { q = "", sort } = await searchParams;
  const query = q.trim();
  const products = await getProducts({ query: query || undefined, sort });

  return (
    <>
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">
        {query ? <>Results for &ldquo;{query}&rdquo;</> : "Search"}
      </h1>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {products.length} {products.length === 1 ? "product" : "products"}
        </p>
        <SortLinks basePath="/search" active={sort} extra={query ? { q: query } : undefined} />
      </div>
      <ProductGrid products={products} />
    </>
  );
}
