"use server";

import { revalidatePath } from "next/cache";
import { AuthError, requireUser } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/review";
import { deleteReview, upsertReview } from "@/lib/services/review.service";
import { ServiceError } from "@/lib/services/product.service";
import type { ActionResult, IReviewDTO } from "@/types";

export async function upsertReviewAction(
  productId: string,
  rating: number,
  comment: string
): Promise<ActionResult<IReviewDTO>> {
  try {
    const user = await requireUser();
    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      return {
        success: false,
        message: "Please fix the review errors.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const review = await upsertReview(
      user.id,
      productId,
      parsed.data.rating,
      parsed.data.comment
    );

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Your review has been saved.",
      data: review,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    console.error("[upsertReviewAction]", error);
    return { success: false, message: "Failed to save review." };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productId?: string
): Promise<ActionResult> {
  try {
    const user = await requireUser();
    const res = await deleteReview(reviewId, user.id, user.role);

    revalidatePath(`/products/${productId || res.productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");

    return {
      success: true,
      message: "Review deleted.",
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    console.error("[deleteReviewAction]", error);
    return { success: false, message: "Failed to delete review." };
  }
}
