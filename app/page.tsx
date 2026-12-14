import Link from "next/link";
import { ProductGrid } from "@/components/product-card";
import { SortLinks } from "@/components/sort-links";
import { getCollections, getProducts } from "@/lib/shopify";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ sort?: string }> }) {
  const { sort } = await searchParams;
  const [products, collections] = await Promise.all([getProducts({ sort }), getCollections()]);

  return (
    <>
      <section className="mb-12 rounded-2xl bg-stone-100 px-6 py-14 sm:px-12">
        <h1 className="max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">Everyday pieces, made to last.</h1>
        <p className="mt-4 max-w-md text-muted">
          Browse the catalog, pick a size and colour, and check out on Shopify.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          {collections.map((c) => (
            <Link
              key={c.id}
              href={`/collections/${c.handle}`}
              className="rounded-full bg-white px-4 py-2 text-sm font-medium hover:bg-ink hover:text-white"
            >
              {c.title}
            </Link>
          ))}
        </div>
      </section>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">All products</h2>
        <SortLinks basePath="/" active={sort} />
      </div>
      <ProductGrid products={products} />
    </>
  );
}
