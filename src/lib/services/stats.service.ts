import { connectToDatabase } from "@/lib/mongodb";
import Order from "@/models/Order";
import Product from "@/models/Product";
import User from "@/models/User";
import RevenueEntry from "@/models/RevenueEntry";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";

export interface DashboardRevenueStats {
  today: number;
  yesterday: number;
  thisWeek: number;
  lastWeek: number;
  total: number;
  dailySeries: { label: string; amount: number }[];
}

export interface DashboardOrderStats {
  total: number;
  pending: number;
  inProgress: number;
  delivered: number;
  cancelledRejected: number;
  returnRequested: number;
}

export async function getRevenueStats(): Promise<DashboardRevenueStats> {
  await connectToDatabase();
  const { now, todayStart, yesterdayStart, thisWeekStart, lastWeekStart, lastWeekEnd } =
    getRevenueDateRanges();

  const sevenDaysAgo = new Date(todayStart);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [agg, totalAgg, dailyAgg] = await Promise.all([
    RevenueEntry.aggregate<{
      _id: null;
      today: number;
      yesterday: number;
      thisWeek: number;
      lastWeek: number;
    }>([
      {
        $match: {
          createdAt: { $gte: lastWeekStart, $lte: now },
        },
      },
      {
        $group: {
          _id: null,
          today: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", todayStart] }, "$amount", 0],
            },
          },
          yesterday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", yesterdayStart] },
                    { $lt: ["$createdAt", todayStart] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          thisWeek: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", thisWeekStart] }, "$amount", 0],
            },
          },
          lastWeek: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", lastWeekStart] },
                    { $lt: ["$createdAt", lastWeekEnd] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
        },
      },
    ]),
    RevenueEntry.aggregate<{ _id: null; total: number }>([
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
    RevenueEntry.aggregate<{ _id: string; amount: number }>([
      { $match: { createdAt: { $gte: sevenDaysAgo, $lte: now } } },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const dailyMap = new Map(dailyAgg.map((d) => [d._id, d.amount]));
  const dailySeries: { label: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(todayStart);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    dailySeries.push({
      label,
      amount: Number((dailyMap.get(key) ?? 0).toFixed(2)),
    });
  }

  return {
    today: Number((agg[0]?.today ?? 0).toFixed(2)),
    yesterday: Number((agg[0]?.yesterday ?? 0).toFixed(2)),
    thisWeek: Number((agg[0]?.thisWeek ?? 0).toFixed(2)),
    lastWeek: Number((agg[0]?.lastWeek ?? 0).toFixed(2)),
    total: Number((totalAgg[0]?.total ?? 0).toFixed(2)),
    dailySeries,
  };
}

export async function getAdminDashboardStats() {
  await connectToDatabase();

  const [
    orderStatusCounts,
    revenue,
    recentOrdersDocs,
    lowStockDocs,
    totalProducts,
    totalCustomers,
  ] = await Promise.all([
    Order.aggregate<{ _id: string; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    getRevenueStats(),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
  ]);

  const countMap = new Map(orderStatusCounts.map((s) => [s._id, s.count]));
  const getCount = (status: string) => countMap.get(status) ?? 0;

  const orders: DashboardOrderStats = {
    total: Array.from(countMap.values()).reduce((sum, c) => sum + c, 0),
    pending: getCount("PENDING"),
    inProgress: getCount("CONFIRMED") + getCount("SHIPPED"),
    delivered: getCount("DELIVERED"),
    cancelledRejected: getCount("CANCELLED") + getCount("REJECTED"),
    returnRequested: getCount("RETURN_REQUESTED"),
  };

  return {
    orders,
    revenue,
    recentOrders: recentOrdersDocs.map(serializeOrder),
    lowStockProducts: lowStockDocs.map(serializeProduct),
    totalProducts,
    totalCustomers,
  };
}
