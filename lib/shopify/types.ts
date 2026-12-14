export type Money = { amount: string; currencyCode: string };

export type Image = { url: string; altText: string | null; width: number; height: number };

export type SelectedOption = { name: string; value: string };

export type ProductOption = { name: string; optionValues: { name: string }[] };

export type ProductVariant = {
  id: string;
  title: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  price: Money;
  compareAtPrice: Money | null;
  image: Image | null;
};

export type ProductCard = {
  id: string;
  handle: string;
  title: string;
  availableForSale: boolean;
  featuredImage: Image | null;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  compareAtPriceRange: { minVariantPrice: Money };
};

export type Product = ProductCard & {
  description: string;
  descriptionHtml: string;
  vendor: string;
  options: ProductOption[];
  images: { nodes: Image[] };
  variants: { nodes: ProductVariant[] };
  seo: { title: string | null; description: string | null };
};

export type Collection = {
  id: string;
  handle: string;
  title: string;
  description: string;
  seo: { title: string | null; description: string | null };
};

export type CartLine = {
  id: string;
  quantity: number;
  cost: { totalAmount: Money };
  merchandise: {
    id: string;
    title: string;
    selectedOptions: SelectedOption[];
    image: Image | null;
    product: { handle: string; title: string };
  };
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: { subtotalAmount: Money; totalAmount: Money };
  lines: { nodes: CartLine[] };
};

export type SortKey = "RELEVANCE" | "BEST_SELLING" | "CREATED_AT" | "PRICE";
