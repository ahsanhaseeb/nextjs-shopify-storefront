import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { removeFromCart, updateQuantity } from "@/app/actions/cart";
import { getCartId } from "@/lib/cart-cookie";
import { getCart } from "@/lib/shopify";
import { formatMoney } from "@/lib/utils";

export const metadata: Metadata = { title: "Cart", robots: { index: false } };

export default async function CartPage() {
  const cartId = await getCartId();
  const cart = cartId ? await getCart(cartId).catch(() => null) : null;
  const lines = cart?.lines.nodes ?? [];

  if (!cart || !lines.length) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Your cart is empty</h1>
        <Link href="/" className="mt-6 inline-block rounded-full bg-ink px-6 py-3 text-sm font-medium text-white">
          Continue shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-12 lg:grid-cols-[1fr_360px]">
      <section>
        <h1 className="mb-6 text-3xl font-semibold tracking-tight">Cart</h1>
        <ul className="divide-y divide-line border-y border-line">
          {lines.map((line) => {
            const { merchandise: item } = line;
            const options = item.selectedOptions.filter((o) => o.value !== "Default Title");
            return (
              <li key={line.id} className="flex gap-4 py-6">
                <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-md bg-stone-100">
                  {item.image ? (
                    <Image src={item.image.url} alt={item.image.altText ?? item.product.title} fill sizes="96px" className="object-cover" />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex justify-between gap-4">
                    <Link href={`/products/${item.product.handle}`} className="font-medium hover:underline">
                      {item.product.title}
                    </Link>
                    <span>{formatMoney(line.cost.totalAmount)}</span>
                  </div>
                  {options.length ? (
                    <p className="mt-1 text-sm text-muted">{options.map((o) => o.value).join(" / ")}</p>
                  ) : null}
                  <div className="mt-auto flex items-center gap-4 pt-4">
                    <div className="flex items-center rounded-full border border-line">
                      <form action={updateQuantity}>
                        <input type="hidden" name="lineId" value={line.id} />
                        <input type="hidden" name="quantity" value={line.quantity - 1} />
                        <button className="px-3 py-1" aria-label={`Decrease quantity of ${item.product.title}`}>
                          &minus;
                        </button>
                      </form>
                      <span className="w-6 text-center text-sm" aria-label="Quantity">
                        {line.quantity}
                      </span>
                      <form action={updateQuantity}>
                        <input type="hidden" name="lineId" value={line.id} />
                        <input type="hidden" name="quantity" value={line.quantity + 1} />
                        <button className="px-3 py-1" aria-label={`Increase quantity of ${item.product.title}`}>
                          +
                        </button>
                      </form>
                    </div>
                    <form action={removeFromCart}>
                      <input type="hidden" name="lineId" value={line.id} />
                      <button className="text-sm text-muted underline hover:text-ink">Remove</button>
                    </form>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className="h-fit rounded-xl bg-stone-100 p-6 lg:sticky lg:top-24">
        <h2 className="font-semibold">Summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd>{formatMoney(cart.cost.subtotalAmount)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Shipping and taxes</dt>
            <dd className="text-muted">At checkout</dd>
          </div>
        </dl>
        {/* Shopify hosts checkout; the cart ID carries every line across. */}
        <a
          href={cart.checkoutUrl}
          className="mt-6 block rounded-full bg-ink px-6 py-3.5 text-center text-sm font-medium text-white hover:bg-black/80"
        >
          Check out
        </a>
      </aside>
    </div>
  );
}
