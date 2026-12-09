import { Suspense } from "react";
import Link from "next/link";
import {
  getAdminDashboardStats,
  getRevenueStats,
} from "@/lib/services/stats.service";
import { formatCurrency } from "@/lib/pricing";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";

export const dynamic = "force-dynamic";

async function RevenueCardsSection() {
  const revenue = await getRevenueStats();
  const maxDay = Math.max(
    1,
    ...revenue.dailySeries.map((d) => Math.max(0, d.amount))
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Today&apos;s Revenue</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            {formatCurrency(revenue.today)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Yesterday</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatCurrency(revenue.yesterday)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">This Week</p>
          <p className="mt-2 text-2xl font-extrabold text-sky-600">
            {formatCurrency(revenue.thisWeek)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Last Week</p>
          <p className="mt-2 text-2xl font-extrabold text-slate-900">
            {formatCurrency(revenue.lastWeek)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white">
          <p className="text-xs font-medium text-slate-300">Net Total Revenue</p>
          <p className="mt-2 text-2xl font-extrabold">
            {formatCurrency(revenue.total)}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
          7-Day Net Revenue Ledger
        </h2>
        <div className="mt-4 flex h-36 items-end gap-3">
          {revenue.dailySeries.map((day) => {
            const pct = Math.max(4, Math.round((Math.max(0, day.amount) / maxDay) * 100));
            return (
              <div
                key={day.label}
                className="flex flex-1 flex-col items-center gap-1"
              >
                <span className="text-[11px] font-medium text-slate-600">
                  {formatCurrency(day.amount)}
                </span>
                <div className="flex h-24 w-full items-end rounded-lg bg-slate-100 p-1">
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full rounded-md ${
                      day.amount < 0 ? "bg-rose-500" : "bg-sky-600"
                    }`}
                  />
                </div>
                <span className="text-xs font-medium text-slate-500">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default async function AdminDashboardPage() {
  const stats = await getAdminDashboardStats();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">
            Real-time order pipeline and ledger-backed revenue statistics.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/orders"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Order Statistics Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total Orders</p>
          <p className="mt-1 text-2xl font-bold text-slate-900">
            {stats.orders.total}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-xs font-medium text-amber-800">Pending</p>
          <p className="mt-1 text-2xl font-bold text-amber-900">
            {stats.orders.pending}
          </p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
          <p className="text-xs font-medium text-sky-800">Confirmed / Shipped</p>
          <p className="mt-1 text-2xl font-bold text-sky-900">
            {stats.orders.inProgress}
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-xs font-medium text-emerald-800">Delivered</p>
          <p className="mt-1 text-2xl font-bold text-emerald-900">
            {stats.orders.delivered}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Cancelled / Rejected</p>
          <p className="mt-1 text-2xl font-bold text-slate-700">
            {stats.orders.cancelledRejected}
          </p>
        </div>
        <div className="rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <p className="text-xs font-medium text-orange-800">Return Requests</p>
          <p className="mt-1 text-2xl font-bold text-orange-900">
            {stats.orders.returnRequested}
          </p>
        </div>
      </div>

      {/* Revenue Cards wrapped in Suspense */}
      <Suspense
        fallback={
          <div className="h-36 animate-pulse rounded-2xl bg-slate-200" />
        }
      >
        <RevenueCardsSection />
      </Suspense>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent Orders */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link
              href="/admin/orders?status=ALL"
              className="text-xs font-semibold text-sky-600 hover:underline"
            >
              View all &rarr;
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-2 pr-3">Order</th>
                  <th className="py-2 pr-3">Customer</th>
                  <th className="py-2 pr-3">Total</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentOrders.map((order) => {
                  const customerName =
                    typeof order.user === "object"
                      ? order.user.name
                      : order.shippingAddress.fullName;
                  return (
                    <tr key={order._id} className="hover:bg-slate-50">
                      <td className="py-2.5 pr-3 font-semibold">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-sky-600 hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-700">
                        {customerName}
                      </td>
                      <td className="py-2.5 pr-3 font-medium">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-2.5">
                        <OrderStatusBadge status={order.status} />
                      </td>
                    </tr>
                  );
                })}
                {stats.recentOrders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      No orders placed yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock & Store Totals */}
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Active Products</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.totalProducts}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs text-slate-500">Customers</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {stats.totalCustomers}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-slate-900">
              Low Stock Alerts (&le; 5)
            </h2>
            {stats.lowStockProducts.length === 0 ? (
              <p className="mt-3 text-xs text-slate-500">
                All active products have healthy stock levels.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 text-sm">
                {stats.lowStockProducts.map((p) => (
                  <li
                    key={p._id}
                    className="flex items-center justify-between py-2"
                  >
                    <Link
                      href={`/admin/products/${p._id}/edit`}
                      className="truncate pr-2 font-medium text-slate-800 hover:text-sky-600"
                    >
                      {p.name}
                    </Link>
                    <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">
                      {p.stock} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
