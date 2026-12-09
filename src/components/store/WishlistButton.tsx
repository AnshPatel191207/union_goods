"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

export function WishlistButton({
  productId,
  className = "",
}: {
  productId: string;
  className?: string;
}) {
  const hasHydrated = useWishlistStore((s) => s._hasHydrated);
  const isWishlisted = useWishlistStore((s) =>
    hasHydrated ? s.productIds.includes(productId) : false
  );
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={isWishlisted}
      className={`inline-flex items-center justify-center rounded-full border p-2 transition-colors ${
        isWishlisted
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50 hover:text-rose-600"
      } ${className}`}
    >
      <Heart className={`h-4 w-4 ${isWishlisted ? "fill-rose-500" : ""}`} />
    </button>
  );
}
