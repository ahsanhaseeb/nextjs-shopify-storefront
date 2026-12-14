import "server-only";
import {
  CART_CREATE,
  CART_LINES_ADD,
  CART_LINES_REMOVE,
  CART_LINES_UPDATE,
  CART_QUERY,
  COLLECTION_PRODUCTS_QUERY,
  COLLECTIONS_QUERY,
  PRODUCT_QUERY,
  PRODUCTS_QUERY,
  RECOMMENDATIONS_QUERY,
} from "./queries";
import type { Cart, Collection, Product, ProductCard, SortKey } from "./types";

export * from "./types";

/** Cache tags, so a Shopify webhook can clear exactly the data that changed. */
export const TAGS = { products: "products", collections: "collections" } as const;

const domain = process.env.SHOPIFY_STORE_DOMAIN?.replace(/^https?:\/\//, "");
const token = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const API_VERSION = "2025-10";

// No store configured: fall back to mock.shop, Shopify's public demo Storefront API.
const endpoint =
  domain && token ? `https://${domain}/api/${API_VERSION}/graphql.json` : "https://mock.shop/api";

export const usingMockShop = !(domain && token);

type FetchOptions = {
  query: string;
  variables?: Record<string, unknown>;
  tags?: string[];
  /** Cart reads and all mutations must never be cached. */
  noStore?: boolean;
};

export class ShopifyError extends Error {}

async function shopifyFetch<T>({ query, variables, tags, noStore }: FetchOptions): Promise<T> {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { "X-Shopify-Storefront-Access-Token": token } : {}),
    },
    body: JSON.stringify({ query, variables }),
    ...(noStore ? { cache: "no-store" as const } : { next: { tags, revalidate: 3600 } }),
  });

  if (!res.ok) throw new ShopifyError(`Storefront API responded ${res.status} ${res.statusText}`);

  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };
  if (json.errors?.length) throw new ShopifyError(json.errors.map((e) => e.message).join("; "));
  if (!json.data) throw new ShopifyError("Storefront API returned no data");
  return json.data;
}

/** Mutations report validation problems in userErrors instead of throwing. */
function assertNoUserErrors(errors: { message: string }[]) {
  if (errors.length) throw new ShopifyError(errors.map((e) => e.message).join("; "));
}

/* ---------- Catalog ---------- */

const SORTS: Record<string, { sortKey: SortKey; reverse: boolean }> = {
  featured: { sortKey: "BEST_SELLING", reverse: false },
  newest: { sortKey: "CREATED_AT", reverse: true },
  "price-asc": { sortKey: "PRICE", reverse: false },
  "price-desc": { sortKey: "PRICE", reverse: true },
};
export const SORT_OPTIONS = [
  { slug: "featured", label: "Featured" },
  { slug: "newest", label: "Newest" },
  { slug: "price-asc", label: "Price: low to high" },
  { slug: "price-desc", label: "Price: high to low" },
] as const;

function resolveSort(slug?: string) {
  return SORTS[slug ?? ""] ?? SORTS.featured!;
}

export async function getProducts(opts: { query?: string; sort?: string; first?: number } = {}) {
  const { sortKey, reverse } = resolveSort(opts.sort);
  const data = await shopifyFetch<{ products: { nodes: ProductCard[] } }>({
    query: PRODUCTS_QUERY,
    // RELEVANCE is only valid with a search query; BEST_SELLING is the store's own ranking otherwise.
    variables: {
      first: opts.first ?? (opts.query ? 100 : 24),
      query: opts.query,
      sortKey: opts.query && !opts.sort ? "RELEVANCE" : sortKey,
      reverse,
    },
    tags: [TAGS.products],
  });
  // mock.shop ignores the search argument (a real store filters server-side), so the demo matches titles itself.
  if (usingMockShop && opts.query) {
    const words = opts.query.toLowerCase().split(/\s+/);
    return data.products.nodes.filter((p) => words.every((w) => p.title.toLowerCase().includes(w)));
  }
  return data.products.nodes;
}

export async function getProduct(handle: string) {
  const data = await shopifyFetch<{ product: Product | null }>({
    query: PRODUCT_QUERY,
    variables: { handle },
    tags: [TAGS.products],
  });
  return data.product;
}

export async function getRecommendations(productId: string) {
  const data = await shopifyFetch<{ productRecommendations: ProductCard[] | null }>({
    query: RECOMMENDATIONS_QUERY,
    variables: { productId },
    tags: [TAGS.products],
  });
  return data.productRecommendations ?? [];
}

export async function getCollections() {
  const data = await shopifyFetch<{ collections: { nodes: Collection[] } }>({
    query: COLLECTIONS_QUERY,
    variables: { first: 20 },
    tags: [TAGS.collections],
  });
  return data.collections.nodes;
}

export async function getCollection(handle: string, sort?: string) {
  const { sortKey, reverse } = resolveSort(sort);
  const data = await shopifyFetch<{
    collection: (Collection & { products: { nodes: ProductCard[] } }) | null;
  }>({
    query: COLLECTION_PRODUCTS_QUERY,
    variables: { handle, first: 48, sortKey, reverse },
    tags: [TAGS.collections, TAGS.products],
  });
  return data.collection;
}

/* ---------- Cart ---------- */

export async function getCart(cartId: string) {
  const data = await shopifyFetch<{ cart: Cart | null }>({
    query: CART_QUERY,
    variables: { cartId },
    noStore: true,
  });
  return data.cart;
}

export async function createCart(merchandiseId: string, quantity = 1) {
  const data = await shopifyFetch<{ cartCreate: { cart: Cart; userErrors: { message: string }[] } }>({
    query: CART_CREATE,
    variables: { lines: [{ merchandiseId, quantity }] },
    noStore: true,
  });
  assertNoUserErrors(data.cartCreate.userErrors);
  return data.cartCreate.cart;
}

export async function addCartLine(cartId: string, merchandiseId: string, quantity = 1) {
  const data = await shopifyFetch<{ cartLinesAdd: { cart: Cart; userErrors: { message: string }[] } }>({
    query: CART_LINES_ADD,
    variables: { cartId, lines: [{ merchandiseId, quantity }] },
    noStore: true,
  });
  assertNoUserErrors(data.cartLinesAdd.userErrors);
  return data.cartLinesAdd.cart;
}

export async function updateCartLine(cartId: string, lineId: string, quantity: number) {
  const data = await shopifyFetch<{ cartLinesUpdate: { cart: Cart; userErrors: { message: string }[] } }>({
    query: CART_LINES_UPDATE,
    variables: { cartId, lines: [{ id: lineId, quantity }] },
    noStore: true,
  });
  assertNoUserErrors(data.cartLinesUpdate.userErrors);
  return data.cartLinesUpdate.cart;
}

export async function removeCartLine(cartId: string, lineId: string) {
  const data = await shopifyFetch<{ cartLinesRemove: { cart: Cart; userErrors: { message: string }[] } }>({
    query: CART_LINES_REMOVE,
    variables: { cartId, lineIds: [lineId] },
    noStore: true,
  });
  assertNoUserErrors(data.cartLinesRemove.userErrors);
  return data.cartLinesRemove.cart;
}
