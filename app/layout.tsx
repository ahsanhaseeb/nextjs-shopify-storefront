import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Header } from "@/components/header";
import { usingMockShop } from "@/lib/shopify";
import { siteUrl } from "@/lib/utils";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Storefront", template: "%s | Storefront" },
  description: "A headless Shopify storefront built with Next.js and the Storefront API.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">
        {usingMockShop ? (
          <p className="bg-stone-100 px-4 py-2 text-center text-xs text-muted">
            Demo data from mock.shop. Add your store domain and Storefront token in .env.local to go live.
          </p>
        ) : null}
        <Header />
        <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">{children}</main>
        <footer className="border-t border-line py-8 text-center text-xs text-muted">
          Built with Next.js and the Shopify Storefront API.
        </footer>
      </body>
    </html>
  );
}
