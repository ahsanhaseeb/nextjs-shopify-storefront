import type { Money } from "@/lib/shopify/types";
import { formatMoney } from "@/lib/utils";

export function Price({ price, compareAt, from }: { price: Money; compareAt?: Money | null; from?: boolean }) {
  const onSale = compareAt && Number(compareAt.amount) > Number(price.amount);
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className={onSale ? "text-sale" : undefined}>
        {from ? "From " : ""}
        {formatMoney(price)}
      </span>
      {onSale ? <s className="text-sm text-muted">{formatMoney(compareAt)}</s> : null}
    </span>
  );
}
