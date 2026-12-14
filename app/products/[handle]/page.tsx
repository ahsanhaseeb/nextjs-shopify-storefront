import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { Price } from "@/components/price";
import { ProductGrid } from "@/components/product-card";
import { VariantSelector, selectVariant } from "@/components/variant-selector";
import { getProduct, getRecommendations } from "@/lib/shopify";
import { siteUrl } from "@/lib/utils";

type Props = { params: Promise<{ handle: string }>; searchParams: Promise<Record<string, string | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  const product = await getProduct(handle);
  if (!product) return {};
  const image = product.featuredImage;
  return {
    title: product.seo.title ?? product.title,
    description: product.seo.description ?? product.description.slice(0, 160),
    alternates: { canonical: `/products/${handle}` },
    openGraph: image ? { images: [{ url: image.url, width: image.width, height: image.height }] } : undefined,
  };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ handle }, query] = await Promise.all([params, searchParams]);
  const product = await getProduct(handle);
  if (!product) notFound();

  const selection = Object.fromEntries(Object.entries(query).filter((e): e is [string, string] => Boolean(e[1])));
  const variant = selectVariant(product.variants.nodes, selection);
  if (!variant) notFound();

  // Put the selected variant's image first so the gallery follows the chosen colour.
  const images = variant.image
    ? [variant.image, ...product.images.nodes.filter((i) => i.url !== variant.image!.url)]
    : product.images.nodes;

  const recommendations = await getRecommendations(product.id);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: images.map((i) => i.url),
    brand: { "@type": "Brand", name: product.vendor },
    offers: product.variants.nodes.map((v) => ({
      "@type": "Offer",
      sku: v.id,
      name: v.title,
      price: v.price.amount,
      priceCurrency: v.price.currencyCode,
      availability: v.availableForSale ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${siteUrl}/products/${handle}`,
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="grid gap-3 sm:grid-cols-2">
          {images.map((img, i) => (
            <div
              key={img.url}
              className={`relative aspect-[4/5] overflow-hidden rounded-lg bg-stone-100 ${i === 0 ? "sm:col-span-2" : ""}`}
            >
              <Image
                src={img.url}
                alt={img.altText ?? product.title}
                fill
                priority={i === 0}
                sizes={i === 0 ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 25vw, 50vw"}
                className="object-cover"
              />
            </div>
          ))}
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <p className="text-sm text-muted">{product.vendor}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{product.title}</h1>
          <p className="mt-3 text-lg">
            <Price price={variant.price} compareAt={variant.compareAtPrice} />
          </p>

          <div className="mt-8">
            <VariantSelector
              handle={handle}
              options={product.options}
              variants={product.variants.nodes}
              selected={variant}
            />
          </div>

          <div className="mt-8">
            <AddToCart variantId={variant.id} available={variant.availableForSale} />
          </div>

          {product.descriptionHtml ? (
            <div className="prose-product mt-8 border-t border-line pt-8 text-sm" dangerouslySetInnerHTML={{ __html: product.descriptionHtml }} />
          ) : null}
        </div>
      </div>

      {recommendations.length ? (
        <section className="mt-20">
          <h2 className="mb-6 text-xl font-semibold">You may also like</h2>
          <ProductGrid products={recommendations.slice(0, 4)} />
        </section>
      ) : null}
    </>
  );
}
