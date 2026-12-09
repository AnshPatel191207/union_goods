import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import {
  getFeaturedProducts,
  getFilterOptions,
  getNewArrivals,
} from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  const [featured, newArrivals, filterOptions] = await Promise.all([
    getFeaturedProducts(4).catch(() => []),
    getNewArrivals(8).catch(() => []),
    getFilterOptions().catch(() => ({ categories: [], brands: [] })),
  ]);

  return (
    <div className="pb-16">
      {/* Hero */}
      <section className="border-b border-slate-200 bg-gradient-to-br from-[#170C07] via-[#2C1A12] to-[#4A270F] text-[#FAF6F1]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <span className="inline-flex items-center rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-300 ring-1 ring-sky-400/30">
              Cash on Delivery &bull; 7-Day Returns
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Everyday essentials, curated for modern living.
            </h1>
            <p className="mt-4 text-base text-slate-300 sm:text-lg">
              Explore electronics, fashion, home goods, and accessories with
              transparent pricing, verified buyer reviews, and real-time order
              tracking.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Browse Categories
              </Link>
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <Truck className="h-6 w-6 text-sky-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Free Shipping \$100+</p>
                <p className="text-xs text-slate-400">
                  Fast dispatch across all regions
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <RotateCcw className="h-6 w-6 text-sky-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold">7-Day Easy Returns</p>
                <p className="text-xs text-slate-400">
                  Request returns directly from your order
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
              <ShieldCheck className="h-6 w-6 text-sky-400 shrink-0" />
              <div>
                <p className="text-sm font-semibold">Verified Reviews</p>
                <p className="text-xs text-slate-400">
                  Only confirmed buyers can rate products
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {filterOptions.categories.length > 0 && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">
              Shop by Category
            </h2>
            <Link
              href="/categories"
              className="text-sm font-semibold text-sky-600 hover:text-sky-700"
            >
              View all &rarr;
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {filterOptions.categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-sky-300 hover:shadow-sm"
              >
                <p className="text-base font-bold capitalize text-slate-900 group-hover:text-sky-600">
                  {cat.name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {cat.count} {cat.count === 1 ? "product" : "products"}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cat.subCategories.slice(0, 3).map((sub) => (
                    <span
                      key={sub.name}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] capitalize text-slate-600"
                    >
                      {sub.name}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Featured Products */}
      {featured.length > 0 && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">
              Featured Products
            </h2>
            <Link
              href="/products"
              className="text-sm font-semibold text-sky-600 hover:text-sky-700"
            >
              Explore all &rarr;
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">New Arrivals</h2>
            <Link
              href="/products?sort=newest"
              className="text-sm font-semibold text-sky-600 hover:text-sky-700"
            >
              See newest &rarr;
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
