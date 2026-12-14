"use server";

import { revalidatePath } from "next/cache";
import { getCartId, setCartId } from "@/lib/cart-cookie";
import { addCartLine, createCart, removeCartLine, updateCartLine } from "@/lib/shopify";

export type CartActionState = { ok: boolean; message: string } | null;

export async function addToCart(_prev: CartActionState, formData: FormData): Promise<CartActionState> {
  const variantId = formData.get("variantId");
  if (typeof variantId !== "string" || !variantId) {
    return { ok: false, message: "Please choose an option." };
  }

  try {
    const cartId = await getCartId();
    if (cartId) {
      try {
        await addCartLine(cartId, variantId);
      } catch {
        // The cart expired or was completed at checkout: start a fresh one.
        await setCartId((await createCart(variantId)).id);
      }
    } else {
      await setCartId((await createCart(variantId)).id);
    }
  } catch {
    return { ok: false, message: "Could not add this item. Please try again." };
  }

  revalidatePath("/", "layout");
  return { ok: true, message: "Added to cart" };
}

export async function updateQuantity(formData: FormData) {
  const cartId = await getCartId();
  const lineId = String(formData.get("lineId") ?? "");
  const quantity = Number(formData.get("quantity"));
  if (!cartId || !lineId || !Number.isInteger(quantity)) return;

  if (quantity <= 0) await removeCartLine(cartId, lineId);
  else await updateCartLine(cartId, lineId, quantity);
  revalidatePath("/", "layout");
}

export async function removeFromCart(formData: FormData) {
  const cartId = await getCartId();
  const lineId = String(formData.get("lineId") ?? "");
  if (!cartId || !lineId) return;

  await removeCartLine(cartId, lineId);
  revalidatePath("/", "layout");
}
