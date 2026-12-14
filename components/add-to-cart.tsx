"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { addToCart, type CartActionState } from "@/app/actions/cart";

function SubmitButton({ available }: { available: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={!available || pending}
      className="w-full rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-white transition hover:bg-black/80 disabled:cursor-not-allowed disabled:bg-stone-300"
    >
      {!available ? "Sold out" : pending ? "Adding..." : "Add to cart"}
    </button>
  );
}

export function AddToCart({ variantId, available }: { variantId: string; available: boolean }) {
  const [state, formAction] = useActionState<CartActionState, FormData>(addToCart, null);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="variantId" value={variantId} />
      <SubmitButton available={available} />
      <p aria-live="polite" className={`text-sm ${state?.ok === false ? "text-sale" : "text-muted"}`}>
        {state?.message}
      </p>
    </form>
  );
}
