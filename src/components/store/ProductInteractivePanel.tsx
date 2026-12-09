"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Minus, Plus, ShoppingCart } from "lucide-react";
import type { IProductDTO } from "@/types";
import { useSyncedCart } from "@/hooks/useSyncedCart";
import { WishlistButton } from "@/components/store/WishlistButton";

export function ProductInteractivePanel({ product }: { product: IProductDTO }) {
  const router = useRouter();
  const { addItem } = useSyncedCart();
  const variants = product.variants.length > 0 ? product.variants : ["Standard"];

  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  const outOfStock = product.stock <= 0;

  const handleAddToCart = async () => {
    if (outOfStock) return;
    await addItem({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/logo.svg",
      variant: selectedVariant,
      stock: product.stock,
      quantity,
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700">
          Select Variant
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setSelectedVariant(variant)}
              className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                selectedVariant === variant
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-700 hover:border-slate-400"
              }`}
            >
              {variant}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700">
          Quantity
        </label>
        <div className="mt-2 inline-flex items-center rounded-lg border border-slate-200 bg-white">
          <button
            type="button"
            disabled={outOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-[2.5rem] text-center text-sm font-semibold text-slate-900">
            {outOfStock ? 0 : quantity}
          </span>
          <button
            type="button"
            disabled={outOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            aria-label="Increase quantity"
            className="p-2.5 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <span className="ml-3 text-xs text-slate-500">
          {outOfStock
            ? "Currently out of stock"
            : `${product.stock} available in stock`}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={outOfStock}
          onClick={handleAddToCart}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {addedFeedback ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {outOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </button>

        <WishlistButton productId={product._id} className="h-11 w-11" />
      </div>

      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to previous page
      </button>
    </div>
  );
}
