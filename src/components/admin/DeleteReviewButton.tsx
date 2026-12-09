"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteReviewAction } from "@/actions/review.actions";

export function DeleteReviewButton({
  reviewId,
  productId,
}: {
  reviewId: string;
  productId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          await deleteReviewAction(reviewId, productId);
          router.refresh();
        });
      }}
      aria-label="Delete review"
      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}
