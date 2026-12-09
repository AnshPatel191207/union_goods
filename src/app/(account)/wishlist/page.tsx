"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import type { IProductDTO } from "@/types";
import { formatCurrency } from "@/lib/pricing";

export default function WishlistPage() {
  const hasHydrated = useWishlistStore((s) => s._hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const removeFromWishlist = useWishlistStore((s) => s.removeFromWishlist);

  const [products, setProducts] = useState<IProductDTO[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hasHydrated || productIds.length === 0) return;

    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled) setLoading(true);
    });

    Promise.all(
      productIds.map((id) =>
        fetch(`/api/products/${id}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => (d?.product as IProductDTO) || null)
          .catch(() => null)
      )
    ).then((results) => {
      if (!cancelled) {
        setProducts(results.filter((p): p is IProductDTO => Boolean(p)));
        setLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [hasHydrated, productIds]);

  const displayedProducts = productIds.length === 0 ? [] : products;

  if (!hasHydrated || (productIds.length > 0 && loading)) {
    return <div className="h-56 animate-pulse rounded-2xl bg-slate-200" />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">
        My Wishlist ({displayedProducts.length})
      </h1>

      {displayedProducts.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <Heart className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-base font-semibold text-slate-900">
            Your wishlist is empty
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
          >
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {displayedProducts.map((product) => (
            <div
              key={product._id}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
            >
              <Link
                href={`/products/${product._id}`}
                className="relative block aspect-[4/3] w-full overflow-hidden bg-slate-100"
              >
                <Image
                  src={product.images[0] || "/images/logo.svg"}
                  alt={product.name}
                  fill
                  className="object-cover"
                />
              </Link>
              <div className="flex flex-1 flex-col p-4">
                <Link
                  href={`/products/${product._id}`}
                  className="line-clamp-1 text-sm font-semibold text-slate-900 hover:text-sky-600"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-slate-900">
                  {formatCurrency(product.price)}
                </p>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <Link
                    href={`/products/${product._id}`}
                    className="flex-1 rounded-lg bg-slate-900 py-1.5 text-center text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    View Product
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromWishlist(product._id)}
                    aria-label="Remove from wishlist"
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
