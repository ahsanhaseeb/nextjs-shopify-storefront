import Link from "next/link";
import type { ProductOption, ProductVariant } from "@/lib/shopify/types";
import { optionKey } from "@/lib/utils";

type Selection = Record<string, string>;

/** The variant whose options all match the URL, else the first one in stock. */
export function selectVariant(variants: ProductVariant[], selection: Selection) {
  return (
    variants.find((v) => v.selectedOptions.every((o) => selection[optionKey(o.name)] === o.value)) ??
    variants.find((v) => v.availableForSale) ??
    variants[0]
  );
}

/**
 * Each option value is a link that swaps one option in the URL. A value is marked
 * unavailable when no in-stock variant exists for the rest of the current selection.
 */
export function VariantSelector({
  handle,
  options,
  variants,
  selected,
}: {
  handle: string;
  options: ProductOption[];
  variants: ProductVariant[];
  selected: ProductVariant;
}) {
  // Shopify gives single-variant products one "Title" option; there is nothing to choose.
  if (options.length === 1 && options[0]!.optionValues.length <= 1) return null;

  const current: Selection = Object.fromEntries(selected.selectedOptions.map((o) => [optionKey(o.name), o.value]));

  return (
    <div className="space-y-5">
      {options.map((option) => {
        const key = optionKey(option.name);
        return (
          <fieldset key={option.name}>
            <legend className="mb-2 text-sm font-medium">
              {option.name}: <span className="text-muted">{current[key]}</span>
            </legend>
            <div className="flex flex-wrap gap-2">
              {option.optionValues.map(({ name: value }) => {
                const next = { ...current, [key]: value };
                const match = variants.find((v) =>
                  v.selectedOptions.every((o) => next[optionKey(o.name)] === o.value),
                );
                const available = Boolean(match?.availableForSale);
                const isActive = current[key] === value;
                return (
                  <Link
                    key={value}
                    href={`/products/${handle}?${new URLSearchParams(next)}`}
                    scroll={false}
                    replace
                    aria-current={isActive ? "true" : undefined}
                    aria-disabled={!available}
                    title={available ? value : `${value} (sold out)`}
                    className={[
                      "min-w-12 rounded-md border px-3 py-2 text-center text-sm",
                      isActive ? "border-ink ring-1 ring-ink" : "border-line hover:border-ink",
                      available ? "" : "text-muted line-through",
                    ].join(" ")}
                  >
                    {value}
                  </Link>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
