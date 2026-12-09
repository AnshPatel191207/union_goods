"use server";

import { AuthError, requireUser } from "@/lib/auth-helpers";
import { cartSyncSchema, type CartItemInput } from "@/lib/validations/cart";
import {
  mergeAndSyncCart,
  replaceUserCart,
  type CartSummaryDTO,
} from "@/lib/services/cart.service";
import type { ActionResult } from "@/types";

export async function syncCartOnLoginAction(
  localItems: CartItemInput[]
): Promise<ActionResult<CartSummaryDTO>> {
  try {
    const user = await requireUser();
    const parsed = cartSyncSchema.safeParse({ items: localItems });
    if (!parsed.success) {
      return { success: false, message: "Invalid cart items." };
    }
    const cart = await mergeAndSyncCart(user.id, parsed.data.items);
    return { success: true, message: "Cart synced.", data: cart };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    console.error("[syncCartOnLoginAction]", error);
    return { success: false, message: "Failed to sync cart." };
  }
}

export async function saveCartToDbAction(
  items: CartItemInput[]
): Promise<ActionResult<CartSummaryDTO>> {
  try {
    const user = await requireUser();
    const parsed = cartSyncSchema.safeParse({ items });
    if (!parsed.success) {
      return { success: false, message: "Invalid cart items." };
    }
    const cart = await replaceUserCart(user.id, parsed.data.items);
    return { success: true, message: "Cart saved.", data: cart };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: error.message };
    }
    console.error("[saveCartToDbAction]", error);
    return { success: false, message: "Failed to save cart." };
  }
}
