import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import {
  getProductById,
  getRelatedProducts,
  getTopProductIdsForStaticParams,
} from "@/lib/services/product.service";
import {
  canUserReviewProduct,
  getProductReviews,
} from "@/lib/services/review.service";
import { getCurrentUser } from "@/lib/auth-helpers";
import { formatCurrency } from "@/lib/pricing";
import { ProductInteractivePanel } from "@/components/store/ProductInteractivePanel";
import { ServerContentFrame } from "@/components/store/ServerContentFrame";
import { ReviewSection } from "@/components/reviews/ReviewSection";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export async function generateStaticParams() {
  const ids = await getTopProductIdsForStaticParams(16);
  return ids.map((id) => ({ id }));
}

async function ReviewsBlock({ productId }: { productId: string }) {
  const [reviews, user] = await Promise.all([
    getProductReviews(productId),
    getCurrentUser(),
  ]);
  const canReview = user
    ? await canUserReviewProduct(user.id, productId)
    : false;

  return (
    <ReviewSection
      productId={productId}
      reviews={reviews}
      currentUserId={user?.id}
      canReview={canReview}
    />
  );
}

async function RelatedProductsBlock({
  productId,
  category,
}: {
  productId: string;
  category: string;
}) {
  const related = await getRelatedProducts(productId, category, 3);
  if (related.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">Related Products</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    notFound();
  }

  const mainImage = product.images[0] || "/images/logo.svg";

  return (
    <div className="space-y-10">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/products" className="hover:text-slate-900">
          Products
        </Link>{" "}
        /{" "}
        <Link
          href={`/categories/${encodeURIComponent(product.category)}`}
          className="capitalize hover:text-slate-900"
        >
          {product.category}
        </Link>{" "}
        / <span className="text-slate-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-6 md:grid-cols-2">
        <div className="space-y-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-slate-100">
            <Image
              src={mainImage}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
              priority
            />
          </div>
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.slice(0, 4).map((img, idx) => (
                <div
                  key={idx}
                  className="relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-slate-50"
                >
                  <Image
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    fill
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-600">
              <span>{product.brand}</span>
              <span>&bull;</span>
              <span className="capitalize">{product.subCategory}</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              {product.name}
            </h1>

            <div className="mt-3 flex items-center gap-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-sm font-semibold text-slate-900">
                  {product.rating > 0 ? product.rating.toFixed(1) : "No ratings"}
                </span>
              </div>
              <span className="text-xs text-slate-500">
                ({product.numReviews}{" "}
                {product.numReviews === 1 ? "review" : "reviews"})
              </span>
            </div>

            <p className="mt-4 text-3xl font-extrabold text-slate-900">
              {formatCurrency(product.price)}
            </p>
          </div>

          <ProductInteractivePanel product={product} />
        </div>
      </div>

      {/* Client Component wrapping server-rendered content via children */}
      <ServerContentFrame title="Product Description & Details">
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {product.description}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-slate-500">Brand</dt>
            <dd className="font-medium text-slate-900">{product.brand}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Category</dt>
            <dd className="font-medium capitalize text-slate-900">
              {product.category}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Subcategory</dt>
            <dd className="font-medium capitalize text-slate-900">
              {product.subCategory}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">Payment</dt>
            <dd className="font-medium text-slate-900">Cash on Delivery</dd>
          </div>
        </dl>
      </ServerContentFrame>

      {/* Suspense boundary for Reviews */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 text-xl font-bold text-slate-900">
          Customer Reviews ({product.numReviews})
        </h2>
        <Suspense
          fallback={
            <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
          }
        >
          <ReviewsBlock productId={product._id} />
        </Suspense>
      </section>

      {/* Suspense boundary for Related Products */}
      <Suspense
        fallback={
          <div className="h-56 animate-pulse rounded-2xl bg-slate-100" />
        }
      >
        <RelatedProductsBlock
          productId={product._id}
          category={product.category}
        />
      </Suspense>
    </div>
  );
}
