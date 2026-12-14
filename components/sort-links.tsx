import Link from "next/link";
import { SORT_OPTIONS } from "@/lib/shopify";

/** Plain links, so sorting works without JavaScript and every sort has a shareable URL. */
export function SortLinks({ basePath, active, extra }: { basePath: string; active?: string; extra?: Record<string, string> }) {
  const current = active ?? "featured";
  return (
    <nav aria-label="Sort products" className="flex flex-wrap gap-2 text-sm">
      {SORT_OPTIONS.map(({ slug, label }) => {
        const params = new URLSearchParams(extra);
        if (slug !== "featured") params.set("sort", slug);
        const qs = params.toString();
        const isActive = current === slug;
        return (
          <Link
            key={slug}
            href={qs ? `${basePath}?${qs}` : basePath}
            aria-current={isActive ? "true" : undefined}
            className={`rounded-full border px-3 py-1.5 ${isActive ? "border-ink bg-ink text-white" : "border-line hover:border-ink"}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
