import "server-only";
import { cookies } from "next/headers";

export const CART_COOKIE = "cartId";

export async function getCartId() {
  return (await cookies()).get(CART_COOKIE)?.value;
}

export async function setCartId(id: string) {
  (await cookies()).set(CART_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  });
}
