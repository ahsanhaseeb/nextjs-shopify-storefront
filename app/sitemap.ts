import type { MetadataRoute } from "next";
import { getCollections, getProducts } from "@/lib/shopify";
import { siteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, collections] = await Promise.all([getProducts({ first: 250 }), getCollections()]);
  return [
    { url: siteUrl },
    ...collections.map((c) => ({ url: `${siteUrl}/collections/${c.handle}` })),
    ...products.map((p) => ({ url: `${siteUrl}/products/${p.handle}` })),
  ];
}
