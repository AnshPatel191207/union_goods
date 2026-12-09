import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { id } = await params;
  const order = await getOrderByIdForActor(id, user.id, user.role);
  if (!order) {
    notFound();
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Order Placed Successfully!
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Order <span className="font-semibold">{order.orderNumber}</span> is
          now <span className="font-semibold text-amber-700">Pending</span>{" "}
          confirmation.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 md:grid-cols-2">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Items Ordered
          </h2>
          <ul className="mt-3 space-y-2 text-sm">
            {order.items.map((item, idx) => (
              <li key={idx} className="flex justify-between">
                <span className="text-slate-700">
                  {item.name} ({item.variant}) &times; {item.quantity}
                </span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
            <span>Total (COD)</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
            Shipping To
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
            <p>{order.shippingAddress.phone}</p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          View Order
        </Link>
        <Link
          href="/products"
          className="rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}
