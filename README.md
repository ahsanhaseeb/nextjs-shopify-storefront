# Next.js Shopify Storefront

A headless Shopify storefront built with the **Next.js 16 App Router**, **React 19**, **TypeScript** and **Tailwind CSS v4**, using the Shopify **Storefront API**.

It runs with no setup: without store credentials it reads from [mock.shop](https://mock.shop), Shopify's public demo Storefront API. To use your own store, add your domain and a Storefront access token.

![Home page](docs/home.jpg)

| Product page | Cart | Mobile |
|---|---|---|
| ![Product page with variant selector](docs/product.jpg) | ![Cart with quantity controls](docs/cart.jpg) | ![Product page on mobile](docs/mobile.jpg) |

## Features

- **Catalog:** home grid, collection pages and search, each with sorting (featured, newest, price). Sort and search live in the URL, so every view can be shared and works without JavaScript.
- **Product page:** image gallery, a variant selector driven by URL params (`?size=Medium&color=Green`), sold-out values marked per combination, sale prices, and the selected variant's image shown first.
- **Cart:** server actions for add, update quantity and remove. The cart ID is kept in an `httpOnly` cookie, and expired carts are replaced automatically. Checkout hands off to Shopify's hosted `checkoutUrl`.
- **Caching:** catalog requests are cached and tagged (`products`, `collections`). A signed Shopify webhook at `/api/revalidate` clears only the tag that changed. Cart requests are never cached.
- **SEO:** per-page metadata and canonical URLs, Open Graph images, `Product` JSON-LD with an offer per variant, `sitemap.xml` and `robots.txt`.
- **Accessibility:** semantic forms and fieldsets, `aria-current` on active options and sorts, live region for add-to-cart feedback, and labelled quantity buttons.
- **Performance:** `next/image` with AVIF/WebP from Shopify's CDN, responsive `sizes`, priority loading for above-the-fold images only, and minimal client JavaScript (only the add-to-cart button is a client component).

## Getting started

```bash
git clone https://github.com/ahsanhaseeb/nextjs-shopify-storefront.git
cd nextjs-shopify-storefront
npm install
npm run dev
```

Open http://localhost:3000. It runs on demo data until you connect a store.

### Connect your store

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
|---|---|
| `SHOPIFY_STORE_DOMAIN` | e.g. `your-store.myshopify.com` |
| `SHOPIFY_STOREFRONT_ACCESS_TOKEN` | Public Storefront API token (Headless channel or a custom app) |
| `SHOPIFY_REVALIDATION_SECRET` | Webhook signing secret, used to verify `/api/revalidate` |
| `NEXT_PUBLIC_SITE_URL` | Production URL, used for canonical links, JSON-LD and the sitemap |

### Instant updates from Shopify

In Shopify admin, go to **Settings → Notifications → Webhooks** and point the `products/*` and `collections/*` topics at `https://your-site.com/api/revalidate`. The route checks the `X-Shopify-Hmac-Sha256` signature and then calls `revalidateTag` for the matching tag. Without webhooks, cached data refreshes every hour.

## Project structure

```
app/
  page.tsx                    Home: collections + all products
  collections/[handle]/       Collection page
  products/[handle]/          Product page, variants, JSON-LD, recommendations
  search/                     Search results
  cart/                       Cart with quantity forms and checkout link
  actions/cart.ts             Server actions: add, update, remove
  api/revalidate/route.ts     Signed Shopify webhook -> revalidateTag
  sitemap.ts, robots.ts
components/                   Header, product card/grid, price, sort links, variant selector, add to cart
lib/shopify/
  queries.ts                  GraphQL fragments, queries and mutations
  index.ts                    Typed fetch client, cache tags, catalog + cart functions
  types.ts                    Storefront API types used by the UI
lib/cart-cookie.ts            httpOnly cart cookie helpers
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check with `strict` and `noUncheckedIndexedAccess` |

## Notes

- mock.shop ignores the Storefront API's search argument, so in demo mode the search page filters titles itself. With a real store, Shopify does the searching.
- mock.shop prices are in CAD; a real store uses its own currency.
- `package.json` pins `magic-string` to 0.30 so Tailwind builds on Node 20 releases before 20.19. You can remove the override on Node 20.19+ or 22+.

## License

MIT © Haseeb Ahsan
