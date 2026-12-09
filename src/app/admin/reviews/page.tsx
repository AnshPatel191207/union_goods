import Link from "next/link";
import { Star } from "lucide-react";
import { connectToDatabase } from "@/lib/mongodb";
import Review from "@/models/Review";
import { DeleteReviewButton } from "@/components/admin/DeleteReviewButton";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectToDatabase();
  const reviews = await Review.find()
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Reviews Moderation
        </h1>
        <p className="text-sm text-slate-500">
          Remove inappropriate reviews; product ratings recalculate
          automatically.
        </p>
      </div>

      <div className="space-y-3">
        {reviews.map((r) => {
          const user = r.user as unknown as { name?: string; email?: string };
          const product = r.product as unknown as {
            _id?: string;
            name?: string;
          };
          const productId = product?._id ? String(product._id) : "";

          return (
            <div
              key={String(r._id)}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/products/${productId}`}
                    className="text-sm font-bold text-slate-900 hover:text-sky-600"
                  >
                    {product?.name || "Product"}
                  </Link>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800">
                    <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {r.rating}/5
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  By {user?.name || "User"} ({user?.email || ""}) &bull;{" "}
                  {new Date(r.createdAt).toLocaleDateString()}
                </p>
                <p className="mt-2 text-sm text-slate-700">{r.comment}</p>
              </div>
              <DeleteReviewButton
                reviewId={String(r._id)}
                productId={productId}
              />
            </div>
          );
        })}

        {reviews.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No customer reviews yet.
          </div>
        )}
      </div>
    </div>
  );
}
