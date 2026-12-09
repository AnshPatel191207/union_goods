"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BadgeCheck, Star, Trash2 } from "lucide-react";
import type { IReviewDTO } from "@/types";
import {
  deleteReviewAction,
  upsertReviewAction,
} from "@/actions/review.actions";

export function ReviewSection({
  productId,
  reviews,
  currentUserId,
  canReview,
}: {
  productId: string;
  reviews: IReviewDTO[];
  currentUserId?: string;
  canReview: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const existingOwnReview = currentUserId
    ? reviews.find((r) => r.user._id === currentUserId)
    : undefined;

  const [rating, setRating] = useState(existingOwnReview?.rating ?? 5);
  const [comment, setComment] = useState(existingOwnReview?.comment ?? "");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    startTransition(async () => {
      const res = await upsertReviewAction(productId, rating, comment);
      if (!res.success) {
        setFeedback({ type: "error", text: res.message });
        return;
      }
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    });
  };

  const handleDelete = (reviewId: string) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deleteReviewAction(reviewId, productId);
      if (!res.success) {
        setFeedback({ type: "error", text: res.message });
        return;
      }
      setComment("");
      setRating(5);
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {canReview ? (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              {existingOwnReview ? "Edit Your Review" : "Write a Review"}
            </h3>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
              <BadgeCheck className="h-3.5 w-3.5" />
              Verified Purchase
            </span>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Rating
            </label>
            <div className="mt-1 flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-1"
                >
                  <Star
                    className={`h-5 w-5 ${
                      star <= rating
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-medium text-slate-700"
            >
              Comment
            </label>
            <textarea
              id="review-comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this product..."
              required
              minLength={5}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
            />
          </div>

          {feedback && (
            <p
              role="alert"
              className={`text-xs font-medium ${
                feedback.type === "error" ? "text-rose-600" : "text-emerald-600"
              }`}
            >
              {feedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            {isPending
              ? "Saving..."
              : existingOwnReview
              ? "Update Review"
              : "Submit Review"}
          </button>
        </form>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
          Reviews can only be submitted by customers who have received this
          product in a delivered order.
        </div>
      )}

      {reviews.length === 0 ? (
        <p className="text-sm text-slate-500">
          No reviews yet. Be the first verified buyer to review this product.
        </p>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isOwner = currentUserId && review.user._id === currentUserId;
            return (
              <div
                key={review._id}
                className="rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {review.user.name}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <BadgeCheck className="h-3 w-3" />
                        Verified Buyer
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                      <span className="ml-2 text-xs text-slate-400">
                        {new Date(review.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {isOwner && (
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(review._id)}
                      aria-label="Delete your review"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm text-slate-700">{review.comment}</p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
