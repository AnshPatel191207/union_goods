"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Banknote } from "lucide-react";
import {
  shippingAddressSchema,
  type ShippingAddressInput,
} from "@/lib/validations/order";
import { placeOrderAction } from "@/actions/order.actions";
import { useCartStore } from "@/lib/stores/cart.store";
import { formatCurrency } from "@/lib/pricing";
import type { ICartItemDTO } from "@/types";

export function CheckoutForm({
  initialName,
  items,
  subtotal,
  shippingFee,
  total,
}: {
  initialName: string;
  items: ICartItemDTO[];
  subtotal: number;
  shippingFee: number;
  total: number;
}) {
  const clearCart = useCartStore((s) => s.clearCart);
  const [isPending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShippingAddressInput>({
    resolver: zodResolver(shippingAddressSchema),
    defaultValues: {
      fullName: initialName,
      phone: "",
      addressLine: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const onSubmit = (values: ShippingAddressInput) => {
    setServerError(null);
    startTransition(async () => {
      const res = await placeOrderAction(values);
      if (res && !res.success) {
        setServerError(res.message);
        return;
      }
      clearCart();
    });
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Your cart is empty
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          href="/products"
          className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2"
      >
        <h2 className="text-lg font-bold text-slate-900">Shipping Address</h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="checkout-fullName"
              className="block text-sm font-medium text-slate-700"
            >
              Full Name
            </label>
            <input
              id="checkout-fullName"
              type="text"
              {...register("fullName")}
              aria-describedby={errors.fullName ? "err-fullName" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.fullName && (
              <p
                id="err-fullName"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.fullName.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-phone"
              className="block text-sm font-medium text-slate-700"
            >
              Phone Number
            </label>
            <input
              id="checkout-phone"
              type="tel"
              placeholder="+1 555 012 3456"
              {...register("phone")}
              aria-describedby={errors.phone ? "err-phone" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.phone && (
              <p
                id="err-phone"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="checkout-addressLine"
            className="block text-sm font-medium text-slate-700"
          >
            Address Line
          </label>
          <input
            id="checkout-addressLine"
            type="text"
            placeholder="Street address, apartment, suite"
            {...register("addressLine")}
            aria-describedby={errors.addressLine ? "err-addressLine" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.addressLine && (
            <p
              id="err-addressLine"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.addressLine.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="checkout-city"
              className="block text-sm font-medium text-slate-700"
            >
              City
            </label>
            <input
              id="checkout-city"
              type="text"
              {...register("city")}
              aria-describedby={errors.city ? "err-city" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.city && (
              <p
                id="err-city"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-state"
              className="block text-sm font-medium text-slate-700"
            >
              State
            </label>
            <input
              id="checkout-state"
              type="text"
              {...register("state")}
              aria-describedby={errors.state ? "err-state" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.state && (
              <p
                id="err-state"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="checkout-pincode"
              className="block text-sm font-medium text-slate-700"
            >
              Pincode / ZIP
            </label>
            <input
              id="checkout-pincode"
              type="text"
              {...register("pincode")}
              aria-describedby={errors.pincode ? "err-pincode" : undefined}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
            {errors.pincode && (
              <p
                id="err-pincode"
                role="alert"
                className="mt-1 text-xs text-rose-600"
              >
                {errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Banknote className="h-5 w-5 text-emerald-600" />
            Payment Method: Cash on Delivery (COD)
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Pay in cash when your order is delivered to your doorstep.
          </p>
        </div>

        {serverError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending ? "Placing Order..." : `Place Order (${formatCurrency(total)})`}
        </button>
      </form>

      <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
        <ul className="mt-4 divide-y divide-slate-100">
          {items.map((item) => (
            <li
              key={`${item.productId}-${item.variant}`}
              className="flex items-center justify-between py-2.5 text-sm"
            >
              <div className="pr-2">
                <p className="font-medium text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.variant} &times; {item.quantity}
                </p>
              </div>
              <span className="font-semibold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Subtotal</dt>
            <dd className="font-semibold">{formatCurrency(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Shipping</dt>
            <dd className="font-semibold">
              {shippingFee === 0 ? "Free" : formatCurrency(shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
            <dt>Total</dt>
            <dd>{formatCurrency(total)}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
