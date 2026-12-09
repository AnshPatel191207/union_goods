import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductsToolbar } from "@/components/store/ProductsToolbar";

export const revalidate = 60;

interface ProductsPageProps {
  searchParams: Promise<{
    search?: string;
    page?: string;
    sort?: string;
    category?: string;
    subCategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const page = Number(params.page) || 1;

  const data = await listProducts({
    search: params.search,
    category: params.category,
    subCategory: params.subCategory,
    brand: params.brand,
    minPrice: params.minPrice ? Number(params.minPrice) : undefined,
    maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
    sort: params.sort,
    page,
    limit: 12,
  }).catch(() => ({
    products: [],
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 1,
  }));

  const buildPageHref = (targetPage: number) => {
    const next = new URLSearchParams();
    if (params.search) next.set("search", params.search);
    if (params.category) next.set("category", params.category);
    if (params.subCategory) next.set("subCategory", params.subCategory);
    if (params.brand) next.set("brand", params.brand);
    if (params.minPrice) next.set("minPrice", params.minPrice);
    if (params.maxPrice) next.set("maxPrice", params.maxPrice);
    if (params.sort) next.set("sort", params.sort);
    next.set("page", String(targetPage));
    return `/products?${next.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {params.subCategory
              ? `${params.category} / ${params.subCategory}`
              : params.category
              ? params.category
              : "All Products"}
          </h1>
          <p className="text-sm text-slate-500">
            Showing {data.products.length} of {data.total} products
          </p>
        </div>
      </div>

      <ProductsToolbar />

      {data.products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <p className="text-base font-semibold text-slate-900">
            No products match your filters.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing some filters or searching for another term.
          </p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white"
          >
            View All Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="flex items-center justify-center gap-2 pt-4"
        >
          {Array.from({ length: data.totalPages }, (_, i) => i + 1).map((p) => (
            <Link
              key={p}
              href={buildPageHref(p)}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                p === data.page
                  ? "bg-slate-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              {p}
            </Link>
          ))}
        </nav>
      )}
    </div>
  );
}
