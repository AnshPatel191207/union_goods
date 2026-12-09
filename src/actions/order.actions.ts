"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError, requireUser } from "@/lib/auth-helpers";
import {
  orderStatusUpdateSchema,
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/order";
import {
  createOrderFromCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { ServiceError } from "@/lib/services/product.service";
import type { ActionResult, IOrderDTO, OrderStatus } from "@/types";

export async function placeOrderAction(
  shippingAddress: ShippingAddressInput
): Promise<ActionResult<IOrderDTO>> {
  let createdOrderId: string | null = null;

  try {
    const user = await requireUser();
    const parsed = shippingAddressSchema.safeParse(shippingAddress);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please check your shipping address details.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const order = await createOrderFromCart(user.id, parsed.data);
    createdOrderId = order._id;

    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/products");
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    console.error("[placeOrderAction]", error);
    return {
      success: false,
      message: "Failed to place order. Please try again.",
    };
  }

  // redirect() must be called outside try/catch
  if (createdOrderId) {
    redirect(`/orders/${createdOrderId}/success`);
  }

  return { success: false, message: "Order creation failed." };
}

export async function updateOrderStatusAction(params: {
  orderId: string;
  nextStatus: OrderStatus;
  reason?: string;
}): Promise<ActionResult<IOrderDTO>> {
  try {
    const user = await requireUser();
    const parsed = orderStatusUpdateSchema.safeParse(params);
    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid status update request.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const updated = await transitionOrderStatus({
      orderId: parsed.data.orderId,
      nextStatus: parsed.data.nextStatus,
      actorId: user.id,
      actorRole: user.role,
      reason: parsed.data.reason,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${parsed.data.orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${parsed.data.orderId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: `Order status updated to ${updated.status}.`,
      data: updated,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    console.error("[updateOrderStatusAction]", error);
    return {
      success: false,
      message: "Failed to update order status.",
    };
  }
}
