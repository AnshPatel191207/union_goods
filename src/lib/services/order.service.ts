import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Order, { type IOrder } from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import { calculateShippingFee } from "@/lib/pricing";
import { canTransition, STOCK_RESTORE_STATUSES } from "@/lib/order-status";
import { ServiceError } from "@/lib/services/product.service";
import type { IOrderDTO, IShippingAddress, OrderStatus, UserRole } from "@/types";

export function serializeOrder(doc: IOrder | Record<string, unknown>): IOrderDTO {
  const o = doc as Record<string, unknown>;
  const rawUser = o.user as Record<string, unknown> | string;
  const userObj =
    rawUser && typeof rawUser === "object" && "_id" in rawUser
      ? {
          _id: String(rawUser._id),
          name: String(rawUser.name ?? ""),
          email: String(rawUser.email ?? ""),
        }
      : String(rawUser);

  const items = Array.isArray(o.items)
    ? o.items.map((item: Record<string, unknown>) => ({
        product: String(item.product),
        name: String(item.name),
        image: String(item.image),
        price: Number(item.price),
        variant: String(item.variant),
        quantity: Number(item.quantity),
      }))
    : [];

  const statusHistory = Array.isArray(o.statusHistory)
    ? o.statusHistory.map((h: Record<string, unknown>) => ({
        status: h.status as OrderStatus,
        changedBy: String(h.changedBy),
        role: h.role as UserRole,
        note: h.note ? String(h.note) : undefined,
        changedAt: new Date(h.changedAt as string | Date).toISOString(),
      }))
    : [];

  return {
    _id: String(o._id),
    orderNumber: String(o.orderNumber),
    user: userObj,
    items,
    shippingAddress: o.shippingAddress as IShippingAddress,
    subtotal: Number(o.subtotal),
    shippingFee: Number(o.shippingFee),
    total: Number(o.total),
    paymentMethod: "COD",
    status: o.status as OrderStatus,
    statusHistory,
    deliveredAt: o.deliveredAt
      ? new Date(o.deliveredAt as string | Date).toISOString()
      : undefined,
    createdAt: new Date(o.createdAt as string | Date).toISOString(),
    updatedAt: new Date(o.updatedAt as string | Date).toISOString(),
  };
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = Math.floor(1000 + Math.random() * 9000);
  return `VLR-${datePart}-${randPart}`;
}

export async function createOrderFromCart(
  userId: string,
  shippingAddress: IShippingAddress
): Promise<IOrderDTO> {
  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new ServiceError("Your cart is empty.", 400);
  }

  const productIds = cart.items.map((i) => i.product);
  const products = await Product.find({
    _id: { $in: productIds },
  }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems: {
    product: mongoose.Types.ObjectId;
    name: string;
    image: string;
    price: number;
    variant: string;
    quantity: number;
  }[] = [];

  for (const item of cart.items) {
    const product = productMap.get(String(item.product));
    if (!product || !product.isActive) {
      throw new ServiceError(
        `One of the products in your cart is no longer available.`,
        409
      );
    }
    if (product.stock < item.quantity) {
      throw new ServiceError(
        `Insufficient stock for "${product.name}". Only ${product.stock} available.`,
        409
      );
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images[0] || "/images/logo.svg",
      price: product.price,
      variant: item.variant || "Standard",
      quantity: item.quantity,
    });
  }

  // Atomically decrement stock for each item; rollback previous decrements if any fails
  const decremented: { productId: mongoose.Types.ObjectId; quantity: number }[] = [];
  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        { $inc: { stock: -item.quantity } },
        { returnDocument: "after" }
      );
      if (!updated) {
        throw new ServiceError(
          `Insufficient stock for "${item.name}". Please review your cart.`,
          409
        );
      }
      decremented.push({ productId: item.product, quantity: item.quantity });
    }
  } catch (err) {
    // Restore already decremented stock
    for (const d of decremented) {
      await Product.updateOne(
        { _id: d.productId },
        { $inc: { stock: d.quantity } }
      );
    }
    throw err;
  }

  const subtotal = Number(
    orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0).toFixed(2)
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = Number((subtotal + shippingFee).toFixed(2));

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: new mongoose.Types.ObjectId(userId),
    items: orderItems,
    shippingAddress,
    subtotal,
    shippingFee,
    total,
    paymentMethod: "COD",
    status: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        changedBy: new mongoose.Types.ObjectId(userId),
        role: "USER",
        note: "Order placed (Cash on Delivery)",
        changedAt: new Date(),
      },
    ],
  });

  await Cart.updateOne({ user: userId }, { $set: { items: [] } });

  return serializeOrder(order.toObject());
}

export async function listUserOrders(userId: string, statusGroup?: string) {
  await connectToDatabase();
  const filter: Record<string, unknown> = { user: userId };

  switch (statusGroup) {
    case "active":
      filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
      break;
    case "delivered":
      filter.status = "DELIVERED";
      break;
    case "cancelled":
      filter.status = { $in: ["CANCELLED", "REJECTED"] };
      break;
    case "returns":
      filter.status = {
        $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
      };
      break;
    default:
      break;
  }

  const docs = await Order.find(filter).sort({ createdAt: -1 }).lean();
  return docs.map(serializeOrder);
}

export async function listAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  await connectToDatabase();
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim();
    const regex = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    const matchingUsers = await mongoose
      .model("User")
      .find({ $or: [{ email: regex }, { name: regex }] })
      .select("_id")
      .lean();
    const userIds = matchingUsers.map((u) => u._id);

    filter.$or = [
      { orderNumber: regex },
      { "shippingAddress.fullName": regex },
      ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : []),
    ];
  }

  const [docs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  return {
    orders: docs.map(serializeOrder),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getOrderByIdForActor(
  orderId: string,
  actorId: string,
  actorRole: UserRole
): Promise<IOrderDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) return null;
  await connectToDatabase();

  const query = Order.findById(orderId);
  if (actorRole === "ADMIN") {
    query.populate("user", "name email");
  }
  const doc = await query.lean();
  if (!doc) return null;

  const ownerId =
    typeof doc.user === "object" && "_id" in doc.user
      ? String(doc.user._id)
      : String(doc.user);

  if (actorRole !== "ADMIN" && ownerId !== actorId) {
    return null;
  }

  return serializeOrder(doc);
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  reason?: string;
}): Promise<IOrderDTO> {
  const { orderId, nextStatus, actorId, actorRole, reason } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError("Invalid order ID", 400);
  }

  await connectToDatabase();

  const existing = await Order.findById(orderId).lean();
  if (!existing) {
    throw new ServiceError("Order not found", 404);
  }

  if (actorRole !== "ADMIN" && String(existing.user) !== actorId) {
    throw new ServiceError("Order not found", 404);
  }

  const check = canTransition(
    existing.status,
    nextStatus,
    actorRole,
    existing.deliveredAt
  );
  if (!check.allowed || !check.rule) {
    throw new ServiceError(
      check.reason || "Invalid order status transition",
      409
    );
  }

  const trimmedReason = reason?.trim() || "";
  if (check.rule.requiresReason && trimmedReason.length < 3) {
    throw new ServiceError(
      `A reason (at least 3 characters) is required when changing status to ${nextStatus}.`,
      400
    );
  }

  const updateSet: Record<string, unknown> = { status: nextStatus };
  if (nextStatus === "DELIVERED") {
    updateSet.deliveredAt = new Date();
  }

  // Atomic conditional update to prevent race conditions
  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: existing.status },
    {
      $set: updateSet,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: trimmedReason || undefined,
          changedAt: new Date(),
        },
      },
    },
    { returnDocument: "after" }
  )
    .populate("user", "name email")
    .lean();

  if (!updated) {
    throw new ServiceError(
      "Order status was modified concurrently. Please refresh and try again.",
      409
    );
  }

  // Restore stock when cancelled, rejected, or returned
  if (STOCK_RESTORE_STATUSES.includes(nextStatus)) {
    await Promise.all(
      updated.items.map((item) =>
        Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } }
        )
      )
    );
  }

  // Ledger revenue entries
  if (nextStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "SALE",
          amount: updated.total,
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -Math.abs(updated.total),
          createdAt: new Date(),
        },
      },
      { upsert: true }
    );
  }

  return serializeOrder(updated);
}
