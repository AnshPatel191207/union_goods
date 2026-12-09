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

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { id } = await params;
  const order = await getOrderByIdForActor(id, user.id, "ADMIN");
  if (!order) {
    notFound();
  }

  const customerName =
    typeof order.user === "object"
      ? order.user.name
      : order.shippingAddress.fullName;
  const customerEmail =
    typeof order.user === "object" ? order.user.email : "N/A";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/admin/orders"
            className="text-xs font-medium text-sky-600 hover:underline"
          >
            &larr; Back to Orders
          </Link>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-slate-500">
            Customer: {customerName} ({customerEmail}) &bull;{" "}
            {new Date(order.createdAt).toLocaleString()}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          Allowed Status Actions
        </h2>
        <OrderActionButtons
          orderId={order._id}
          currentStatus={order.status}
          role="ADMIN"
          deliveredAt={order.deliveredAt}
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-slate-900">Order Items</h2>
        <ul className="mt-3 divide-y divide-slate-100">
          {order.items.map((item, idx) => (
            <li key={idx} className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <div className="relative h-12 w-12 overflow-hidden rounded-lg bg-slate-100">
                  <Image
                    src={item.image || "/images/logo.svg"}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {item.variant} &times; {item.quantity} &bull;{" "}
                    {formatCurrency(item.price)}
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
          <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold">
            <dt>Total ({order.paymentMethod})</dt>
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
          <h2 className="text-base font-bold text-slate-900">Status History</h2>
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
