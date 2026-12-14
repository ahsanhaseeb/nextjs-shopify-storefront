import Link from "next/link";
import { Suspense } from "react";
import { getCartId } from "@/lib/cart-cookie";
import { getCart, getCollections } from "@/lib/shopify";

async function CartCount() {
  const cartId = await getCartId();
  const cart = cartId ? await getCart(cartId).catch(() => null) : null;
  const count = cart?.totalQuantity ?? 0;
  return (
    <Link href="/cart" className="relative text-sm font-medium" aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}>
      Cart
      <span className="ml-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1.5 text-xs text-white">
        {count}
      </span>
    </Link>
  );
}

export async function Header() {
  const collections = await getCollections();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-4 sm:px-6">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          Storefront
        </Link>
        <nav aria-label="Collections" className="hidden gap-5 text-sm text-muted md:flex">
          {collections.slice(0, 6).map((c) => (
            <Link key={c.id} href={`/collections/${c.handle}`} className="hover:text-ink">
              {c.title}
            </Link>
          ))}
        </nav>
        <form action="/search" role="search" className="ml-auto">
          <label htmlFor="q" className="sr-only">
            Search products
          </label>
          <input
            id="q"
            name="q"
            type="search"
            placeholder="Search"
            className="w-32 rounded-full border border-line px-4 py-1.5 text-sm outline-none focus:border-ink sm:w-56"
          />
        </form>
        <Suspense fallback={<span className="text-sm font-medium">Cart</span>}>
          <CartCount />
        </Suspense>
      </div>
    </header>
  );
}
