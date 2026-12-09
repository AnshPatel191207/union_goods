import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Cart from "@/models/Cart";
import Product from "@/models/Product";
import type { ICartItemDTO } from "@/types";
import type { CartItemInput } from "@/lib/validations/cart";
import { calculateShippingFee } from "@/lib/pricing";

export interface CartSummaryDTO {
  items: ICartItemDTO[];
  subtotal: number;
  shippingFee: number;
  total: number;
}

async function resolveCartItems(
  rawItems: { product: string | mongoose.Types.ObjectId; variant: string; quantity: number }[]
): Promise<ICartItemDTO[]> {
  if (rawItems.length === 0) return [];

  const validIds = rawItems
    .map((item) => String(item.product))
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length === 0) return [];

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));
  const mergedMap = new Map<string, ICartItemDTO>();

  for (const item of rawItems) {
    const pid = String(item.product);
    const product = productMap.get(pid);
    if (!product) continue;

    const variant = item.variant || product.variants[0] || "Standard";
    const key = `${pid}::${variant}`;
    const existing = mergedMap.get(key);
    const combinedQty = (existing?.quantity ?? 0) + item.quantity;
    const clampedQty = Math.min(Math.max(1, combinedQty), product.stock);

    mergedMap.set(key, {
      productId: pid,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/logo.svg",
      variant,
      quantity: clampedQty,
      stock: product.stock,
    });
  }

  return Array.from(mergedMap.values());
}

function buildCartSummary(items: ICartItemDTO[]): CartSummaryDTO {
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = Number((subtotal + shippingFee).toFixed(2));
  return { items, subtotal, shippingFee, total };
}

export async function getUserCart(userId: string): Promise<CartSummaryDTO> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return buildCartSummary([]);
  }
  const resolved = await resolveCartItems(cart.items);
  return buildCartSummary(resolved);
}

export async function mergeAndSyncCart(
  userId: string,
  localItems: CartItemInput[]
): Promise<CartSummaryDTO> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const combinedRaw = [
    ...(existingCart?.items.map((i) => ({
      product: String(i.product),
      variant: i.variant,
      quantity: i.quantity,
    })) ?? []),
    ...localItems.map((i) => ({
      product: i.productId,
      variant: i.variant,
      quantity: i.quantity,
    })),
  ];

  const resolved = await resolveCartItems(combinedRaw);

  await Cart.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        items: resolved.map((i) => ({
          product: new mongoose.Types.ObjectId(i.productId),
          variant: i.variant,
          quantity: i.quantity,
        })),
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  return buildCartSummary(resolved);
}

export async function replaceUserCart(
  userId: string,
  items: CartItemInput[]
): Promise<CartSummaryDTO> {
  await connectToDatabase();
  const resolved = await resolveCartItems(
    items.map((i) => ({
      product: i.productId,
      variant: i.variant,
      quantity: i.quantity,
    }))
  );

  await Cart.findOneAndUpdate(
    { user: userId },
    {
      $set: {
        items: resolved.map((i) => ({
          product: new mongoose.Types.ObjectId(i.productId),
          variant: i.variant,
          quantity: i.quantity,
        })),
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  return buildCartSummary(resolved);
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectToDatabase();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
