import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderActionButtons } from "@/components/orders/OrderActionButtons";
import { STATUS_LABELS } from "@/lib/order-status";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { id } = await params;
  const order = await getOrderByIdForActor(id, user.id, "USER");
  if (!order) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/orders"
            className="text-xs font-medium text-sky-600 hover:underline"
          >
            &larr; Back to My Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Placed on {new Date(order.createdAt).toLocaleString()} &bull; Payment:{" "}
            {order.paymentMethod}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <OrderActionButtons
          orderId={order._id}
          currentStatus={order.status}
          role="USER"
          deliveredAt={order.deliveredAt}
        />

        <h2 className="mt-4 text-base font-bold text-slate-900">Items</h2>
        <ul className="mt-3 divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <li
              key={`${item.product}-${idx}`}
              className="flex items-center justify-between gap-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="relative h-14 w-14 overflow-hidden rounded-lg bg-slate-100">
                  <Image
                    src={item.image || "/images/logo.svg"}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <Link
                    href={`/products/${item.product}`}
                    className="text-sm font-semibold text-slate-900 hover:text-sky-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {item.variant} &times; {item.quantity} &bull;{" "}
                    {formatCurrency(item.price)} each
                  </p>
                </div>
              </div>
              <span className="text-sm font-bold text-slate-900">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate-600">Subtotal</dt>
            <dd className="font-semibold">{formatCurrency(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate-600">Shipping</dt>
            <dd className="font-semibold">
              {order.shippingFee === 0
                ? "Free"
                : formatCurrency(order.shippingFee)}
            </dd>
          </div>
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
            <dt>Total</dt>
            <dd>{formatCurrency(order.total)}</dd>
          </div>
        </dl>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">
            Shipping Address
          </h2>
          <div className="mt-3 space-y-1 text-sm text-slate-600">
            <p className="font-semibold text-slate-900">
              {order.shippingAddress.fullName}
            </p>
            <p>{order.shippingAddress.addressLine}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p>Phone: {order.shippingAddress.phone}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-base font-bold text-slate-900">
            Status Timeline
          </h2>
          <ol className="mt-3 space-y-3 border-l-2 border-slate-200 pl-4">
            {order.statusHistory.map((entry, idx) => (
              <li key={idx} className="relative">
                <span className="absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full bg-slate-900" />
                <p className="text-sm font-semibold text-slate-900">
                  {STATUS_LABELS[entry.status] ?? entry.status}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(entry.changedAt).toLocaleString()} &bull;{" "}
                  {entry.role}
                </p>
                {entry.note && (
                  <p className="mt-0.5 text-xs text-slate-700">
                    Note: {entry.note}
                  </p>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
