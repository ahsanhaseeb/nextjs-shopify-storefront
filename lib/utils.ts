import type { Money } from "./shopify/types";

export function formatMoney({ amount, currencyCode }: Money) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: currencyCode }).format(
    Number(amount),
  );
}

export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Option names become lowercase query keys: "Size" -> ?size=Medium */
export const optionKey = (name: string) => name.toLowerCase();
