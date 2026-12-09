import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategorySlugPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const category = decodeURIComponent(slug[0] || "");
  const subCategory = slug[1] ? decodeURIComponent(slug[1]) : undefined;

  const data = await listProducts({
    category,
    subCategory,
    sort: sp.sort,
    page: Number(sp.page) || 1,
    limit: 12,
  }).catch(() => ({
    products: [],
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500">
        <Link href="/" className="hover:text-slate-900">
          Home
        </Link>{" "}
        /{" "}
        <Link href="/categories" className="hover:text-slate-900">
          Categories
        </Link>{" "}
        /{" "}
        <Link
          href={`/categories/${encodeURIComponent(category)}`}
          className="capitalize hover:text-slate-900"
        >
          {category}
        </Link>
        {subCategory && (
          <>
            {" "}
            / <span className="capitalize text-slate-900">{subCategory}</span>
          </>
        )}
      </nav>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold capitalize text-slate-900">
            {subCategory ? `${category} — ${subCategory}` : category}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {data.total} {data.total === 1 ? "product" : "products"} found
          </p>
        </div>

        <Link
          href={
            subCategory
              ? `/products?category=${encodeURIComponent(
                  category
                )}&subCategory=${encodeURIComponent(subCategory)}`
              : `/products?category=${encodeURIComponent(category)}`
          }
          className="text-sm font-semibold text-sky-600 hover:text-sky-700"
        >
          Open with full sidebar filters &rarr;
        </Link>
      </div>

      {data.products.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No products in this category yet.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {data.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
