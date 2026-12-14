import Image from "next/image";
import Link from "next/link";
import type { ProductCard as ProductCardType } from "@/lib/shopify/types";
import { Price } from "./price";

export function ProductCard({ product, priority }: { product: ProductCardType; priority?: boolean }) {
  const { minVariantPrice, maxVariantPrice } = product.priceRange;
  const hasRange = minVariantPrice.amount !== maxVariantPrice.amount;

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-stone-100">
        {product.featuredImage ? (
          <Image
            src={product.featuredImage.url}
            alt={product.featuredImage.altText ?? product.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : null}
        {!product.availableForSale ? (
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-medium">Sold out</span>
        ) : null}
      </div>
      <h3 className="mt-3 text-sm font-medium">{product.title}</h3>
      <p className="mt-1 text-sm">
        <Price price={minVariantPrice} compareAt={product.compareAtPriceRange.minVariantPrice} from={hasRange} />
      </p>
    </Link>
  );
}

export function ProductGrid({ products }: { products: ProductCardType[] }) {
  if (!products.length) return <p className="py-16 text-center text-muted">No products found.</p>;
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p, i) => (
        <li key={p.id}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}
