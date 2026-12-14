import { createHmac, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { TAGS } from "@/lib/shopify";

/**
 * Shopify webhook endpoint. Subscribe products/* and collections/* topics to
 * https://your-site.com/api/revalidate and set SHOPIFY_REVALIDATION_SECRET to the
 * webhook signing secret. Only the cache tag for the changed resource is cleared.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.SHOPIFY_REVALIDATION_SECRET;
  if (!secret) return NextResponse.json({ error: "Revalidation is not configured" }, { status: 501 });

  const body = await req.text();
  const signature = req.headers.get("x-shopify-hmac-sha256") ?? "";
  const expected = createHmac("sha256", secret).update(body, "utf8").digest("base64");

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const topic = req.headers.get("x-shopify-topic") ?? "";
  const tag = topic.startsWith("collections/") ? TAGS.collections : topic.startsWith("products/") ? TAGS.products : null;
  if (!tag) return NextResponse.json({ revalidated: false, reason: `Ignored topic "${topic}"` });

  revalidateTag(tag, "max");
  return NextResponse.json({ revalidated: true, tag, now: Date.now() });
}
