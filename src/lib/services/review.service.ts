import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";
import Order from "@/models/Order";
import Product from "@/models/Product";
import { ServiceError } from "@/lib/services/product.service";
import type { IReviewDTO, UserRole } from "@/types";

function serializeReview(doc: Record<string, unknown>): IReviewDTO {
  const rawUser = doc.user as Record<string, unknown> | undefined;
  return {
    _id: String(doc._id),
    product: String(doc.product),
    user: {
      _id: rawUser ? String(rawUser._id) : "",
      name: rawUser ? String(rawUser.name ?? "Customer") : "Customer",
      image: rawUser?.image ? String(rawUser.image) : undefined,
    },
    rating: Number(doc.rating),
    comment: String(doc.comment),
    createdAt: new Date(doc.createdAt as string | Date).toISOString(),
    updatedAt: new Date(doc.updatedAt as string | Date).toISOString(),
  };
}

export async function recalculateProductRating(productId: string): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return;
  const stats = await Review.aggregate<{
    _id: mongoose.Types.ObjectId;
    avgRating: number;
    count: number;
  }>([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        count: { $sum: 1 },
      },
    },
  ]);

  const avg = stats[0]?.avgRating ? Number(stats[0].avgRating.toFixed(2)) : 0;
  const count = stats[0]?.count ?? 0;

  await Product.updateOne(
    { _id: productId },
    { $set: { rating: avg, numReviews: count } }
  );
}

export async function getProductReviews(productId: string): Promise<IReviewDTO[]> {
  if (!mongoose.Types.ObjectId.isValid(productId)) return [];
  await connectToDatabase();
  const docs = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return docs.map((d) => serializeReview(d as unknown as Record<string, unknown>));
}

export async function canUserReviewProduct(
  userId: string,
  productId: string
): Promise<boolean> {
  if (
    !mongoose.Types.ObjectId.isValid(userId) ||
    !mongoose.Types.ObjectId.isValid(productId)
  ) {
    return false;
  }
  await connectToDatabase();
  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });
  return Boolean(deliveredOrder);
}

export async function upsertReview(
  userId: string,
  productId: string,
  rating: number,
  comment: string
): Promise<IReviewDTO> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ServiceError("Invalid product ID", 400);
  }
  await connectToDatabase();

  const productExists = await Product.exists({ _id: productId, isActive: true });
  if (!productExists) {
    throw new ServiceError("Product not found", 404);
  }

  const verified = await canUserReviewProduct(userId, productId);
  if (!verified) {
    throw new ServiceError(
      "Only customers who have received this product (DELIVERED order) can write a review.",
      403
    );
  }

  const updated = await Review.findOneAndUpdate(
    { product: productId, user: userId },
    { $set: { rating, comment: comment.trim() } },
    { upsert: true, returnDocument: "after", runValidators: true }
  )
    .populate("user", "name image")
    .lean();

  await recalculateProductRating(productId);
  return serializeReview(updated as unknown as Record<string, unknown>);
}

export async function deleteReview(
  reviewId: string,
  actorId: string,
  actorRole: UserRole
): Promise<{ productId: string }> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Invalid review ID", 400);
  }
  await connectToDatabase();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found", 404);
  }

  if (actorRole !== "ADMIN" && String(review.user) !== actorId) {
    throw new ServiceError("You can only delete your own review.", 403);
  }

  const productId = String(review.product);
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);

  return { productId };
}
