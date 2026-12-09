import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import Product, { type IProduct } from "@/models/Product";
import Order from "@/models/Order";
import type { IProductDTO } from "@/types";
import type { ProductApiInput } from "@/lib/validations/product";

export class ServiceError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "ServiceError";
    this.status = status;
  }
}

export function serializeProduct(doc: IProduct | Record<string, unknown>): IProductDTO {
  const p = doc as Record<string, unknown>;
  return {
    _id: String(p._id),
    name: String(p.name ?? ""),
    description: String(p.description ?? ""),
    price: Number(p.price ?? 0),
    stock: Number(p.stock ?? 0),
    category: String(p.category ?? ""),
    subCategory: String(p.subCategory ?? ""),
    brand: String(p.brand ?? ""),
    images: Array.isArray(p.images) ? p.images.map(String) : [],
    variants: Array.isArray(p.variants) ? p.variants.map(String) : ["Standard"],
    rating: Number(p.rating ?? 0),
    numReviews: Number(p.numReviews ?? 0),
    isActive: Boolean(p.isActive ?? true),
    isFeatured: Boolean(p.isFeatured ?? false),
    createdAt: p.createdAt ? new Date(p.createdAt as string | Date).toISOString() : undefined,
    updatedAt: p.updatedAt ? new Date(p.updatedAt as string | Date).toISOString() : undefined,
  };
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export async function listProducts(params: ProductQueryParams = {}) {
  await connectToDatabase();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(params.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (!params.includeInactive) {
    filter.isActive = true;
  }
  if (params.category) {
    filter.category = params.category.toLowerCase().trim();
  }
  if (params.subCategory) {
    filter.subCategory = params.subCategory.toLowerCase().trim();
  }
  if (params.brand) {
    filter.brand = new RegExp(`^${escapeRegex(params.brand.trim())}$`, "i");
  }
  if (params.minPrice !== undefined || params.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (params.minPrice !== undefined && !Number.isNaN(params.minPrice)) {
      priceFilter.$gte = params.minPrice;
    }
    if (params.maxPrice !== undefined && !Number.isNaN(params.maxPrice)) {
      priceFilter.$lte = params.maxPrice;
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }
  if (params.search && params.search.trim()) {
    const regex = new RegExp(escapeRegex(params.search.trim()), "i");
    filter.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (params.sort) {
    case "price_asc":
      sortObj = { price: 1 };
      break;
    case "price_desc":
      sortObj = { price: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortObj).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map(serializeProduct),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<IProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();
  const filter: Record<string, unknown> = { _id: id };
  if (!includeInactive) filter.isActive = true;
  const doc = await Product.findOne(filter).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function getFeaturedProducts(limit = 4): Promise<IProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true, isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  if (docs.length > 0) return docs.map(serializeProduct);
  const fallback = await Product.find({ isActive: true })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();
  return fallback.map(serializeProduct);
}

export async function getNewArrivals(limit = 8): Promise<IProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map(serializeProduct);
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<IProductDTO[]> {
  await connectToDatabase();
  const filter: Record<string, unknown> = {
    isActive: true,
    category: category.toLowerCase(),
  };
  if (mongoose.Types.ObjectId.isValid(productId)) {
    filter._id = { $ne: new mongoose.Types.ObjectId(productId) };
  }
  const docs = await Product.find(filter)
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map(serializeProduct);
}

export async function getFilterOptions() {
  await connectToDatabase();
  const rows = await Product.aggregate<{
    _id: { category: string; subCategory: string };
    count: number;
  }>([
    { $match: { isActive: true } },
    {
      $group: {
        _id: { category: "$category", subCategory: "$subCategory" },
        count: { $sum: 1 },
      },
    },
    { $sort: { "_id.category": 1, "_id.subCategory": 1 } },
  ]);

  const brands = await Product.distinct("brand", { isActive: true });

  const categoryMap = new Map<string, { name: string; count: number; subCategories: { name: string; count: number }[] }>();
  for (const row of rows) {
    const cat = row._id.category;
    const sub = row._id.subCategory;
    if (!categoryMap.has(cat)) {
      categoryMap.set(cat, { name: cat, count: 0, subCategories: [] });
    }
    const entry = categoryMap.get(cat)!;
    entry.count += row.count;
    if (sub) {
      entry.subCategories.push({ name: sub, count: row.count });
    }
  }

  return {
    categories: Array.from(categoryMap.values()),
    brands: (brands as string[]).sort((a, b) => a.localeCompare(b)),
  };
}

export async function getTopProductIdsForStaticParams(limit = 24): Promise<string[]> {
  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit)
      .select("_id")
      .lean();
    return docs.map((d) => String(d._id));
  } catch {
    return [];
  }
}

export async function createProduct(input: ProductApiInput): Promise<IProductDTO> {
  await connectToDatabase();
  const created = await Product.create({
    ...input,
    variants: input.variants.length > 0 ? input.variants : ["Standard"],
  });
  return serializeProduct(created.toObject());
}

export async function updateProduct(
  id: string,
  input: Partial<ProductApiInput>
): Promise<IProductDTO> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID", 400);
  }
  await connectToDatabase();
  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { returnDocument: "after", runValidators: true }
  ).lean();
  if (!updated) {
    throw new ServiceError("Product not found", 404);
  }
  return serializeProduct(updated);
}

export async function deleteProduct(id: string): Promise<{ softDeleted: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID", 400);
  }
  await connectToDatabase();
  const existing = await Product.findById(id);
  if (!existing) {
    throw new ServiceError("Product not found", 404);
  }

  const hasOrder = await Order.exists({ "items.product": existing._id });
  if (hasOrder) {
    existing.isActive = false;
    await existing.save();
    return { softDeleted: true };
  }

  await Product.deleteOne({ _id: existing._id });
  return { softDeleted: false };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
