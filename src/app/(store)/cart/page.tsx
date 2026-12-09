"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { useSyncedCart } from "@/hooks/useSyncedCart";
import {
  calculateShippingFee,
  formatCurrency,
  FREE_SHIPPING_THRESHOLD,
} from "@/lib/pricing";

export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const {
    items,
    hasHydrated,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
    clearCart,
  } = useSyncedCart();

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-2xl bg-slate-200" />
      </div>
    );
  }

  const subtotal = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const handleCheckout = () => {
    if (status === "authenticated") {
      router.push("/checkout");
    } else {
      router.push("/login?callbackUrl=/checkout");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-slate-900">Shopping Cart</h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => clearCart()}
            className="text-sm font-medium text-rose-600 hover:underline"
          >
            Clear cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-slate-300" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Your cart is empty
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add some items from the store to see them here.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <Image
                      src={item.image || "/images/logo.svg"}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <Link
                      href={`/products/${item.productId}`}
                      className="text-sm font-semibold text-slate-900 hover:text-sky-600"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Variant: {item.variant}
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-slate-200">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() =>
                        decreaseQuantity(item.productId, item.variant)
                      }
                      aria-label="Decrease quantity"
                      className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2rem] text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= (item.stock ?? 99)}
                      onClick={() =>
                        increaseQuantity(item.productId, item.variant)
                      }
                      aria-label="Increase quantity"
                      className="p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="min-w-[4.5rem] text-right text-sm font-bold text-slate-900">
                    {formatCurrency(item.price * item.quantity)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variant)}
                    aria-label="Remove item"
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Subtotal</dt>
                <dd className="font-semibold text-slate-900">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Shipping</dt>
                <dd className="font-semibold text-slate-900">
                  {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
                </dd>
              </div>
              {subtotal < FREE_SHIPPING_THRESHOLD && (
                <p className="rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-700">
                  Add {formatCurrency(FREE_SHIPPING_THRESHOLD - subtotal)} more
                  for free shipping!
                </p>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-slate-900">
                <dt>Total</dt>
                <dd>{formatCurrency(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="mt-3 text-center text-xs text-slate-500">
              Payment Method: Cash on Delivery (COD)
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
