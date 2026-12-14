import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductGrid } from "@/components/product-card";
import { SortLinks } from "@/components/sort-links";
import { getCollection } from "@/lib/shopify";

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<{ sort?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const collection = await getCollection(handle);
  if (!collection) return {};
  return {
    title: collection.seo.title ?? collection.title,
    description: collection.seo.description ?? collection.description,
    alternates: { canonical: `/collections/${handle}` },
  };
}

export default async function CollectionPage({ params, searchParams }: Props) {
  const [{ handle }, { sort }] = await Promise.all([params, searchParams]);
  const collection = await getCollection(handle, sort);
  if (!collection) notFound();

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight">{collection.title}</h1>
        {collection.description ? <p className="mt-2 max-w-2xl text-muted">{collection.description}</p> : null}
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-muted">{collection.products.nodes.length} products</p>
        <SortLinks basePath={`/collections/${handle}`} active={sort} />
      </div>
      <ProductGrid products={collection.products.nodes} />
    </>
  );
}
