import Link from "next/link";
import { getCurrentUser } from "@/lib/auth-helpers";
import { listUserOrders } from "@/lib/services/order.service";
import { formatCurrency } from "@/lib/pricing";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

const FILTER_TABS = [
  { key: "all", label: "All" },
  { key: "active", label: "Active" },
  { key: "delivered", label: "Delivered" },
  { key: "cancelled", label: "Cancelled" },
  { key: "returns", label: "Returns" },
];

export default async function MyOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) return null;

  const { filter = "all" } = await searchParams;
  const orders = await listUserOrders(user.id, filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
        <div className="flex flex-wrap gap-1.5">
          {FILTER_TABS.map((tab) => (
            <Link
              key={tab.key}
              href={tab.key === "all" ? "/orders" : `/orders?filter=${tab.key}`}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                filter === tab.key
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No orders found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Orders you place will appear here.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
          >
            Shop Products
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const itemCount = order.items.reduce(
              (sum, i) => sum + i.quantity,
              0
            );
            return (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="block rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-sky-300 hover:shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-slate-500">
                      Placed on {new Date(order.createdAt).toLocaleDateString()}{" "}
                      &bull; {itemCount} {itemCount === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <OrderStatusBadge status={order.status} />
                    <span className="text-sm font-bold text-slate-900">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
