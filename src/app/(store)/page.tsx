import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  RotateCcw,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import {
  getFeaturedProducts,
  getFilterOptions,
  getNewArrivals,
} from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

const HERO_SHOWCASE = [
  {
    title: "Flagship Tech",
    subtitle: "Smartphones & Laptops",
    image: "/images/products/apex-pro-smartphone.jpg",
    href: "/categories/electronics",
  },
  {
    title: "Studio Audio",
    subtitle: "ANC Headphones & Buds",
    image: "/images/products/sonicwave-anc-headphones.jpg",
    href: "/categories/electronics/audio",
  },
  {
    title: "Footwear & Apparel",
    subtitle: "Everyday Essentials",
    image: "/images/products/strider-cloud-sneakers.jpg",
    href: "/categories/fashion",
  },
  {
    title: "Watches & Carry",
    subtitle: "Built to Last",
    image: "/images/products/chrono-wristwatch.jpg",
    href: "/categories/accessories",
  },
];

export default async function HomePage() {
  const [featured, newArrivals, filterOptions] = await Promise.all([
    getFeaturedProducts(4).catch(() => []),
    getNewArrivals(8).catch(() => []),
    getFilterOptions().catch(() => ({ categories: [], brands: [] })),
  ]);

  return (
    <div className="pb-20">
      {/* Split Editorial Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1 text-xs font-semibold text-sky-700">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Curated Department Store &bull; Cash on Delivery</span>
              </div>

              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:leading-[1.1]">
                Modern essentials for tech, home, and everyday carry.
              </h1>

              <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
                Discover flagship electronics, tailored apparel, kitchenware, and
                carry goods backed by transparent pricing, verified buyer
                reviews, and real-time order tracking.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-600"
                >
                  Shop All Products
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 hover:border-slate-400"
                >
                  Browse Departments
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-6 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Free shipping over $100
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Pay on delivery
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  7-day easy returns
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
                {HERO_SHOWCASE.map((card) => (
                  <Link
                    key={card.title}
                    href={card.href}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 aspect-[4/3] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <Image
                      src={card.image}
                      alt={card.title}
                      fill
                      sizes="(max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent" />
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <p className="text-sm font-bold leading-tight">
                        {card.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-200">
                        {card.subtitle}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Service & Trust Bar */}
      <section className="border-b border-slate-200 bg-slate-50/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-slate-200 px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5 py-5 sm:pr-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Free Shipping $100+
              </p>
              <p className="text-xs text-slate-500">
                Fast, tracked dispatch across all regions
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 py-5 sm:px-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <RotateCcw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                7-Day Easy Returns
              </p>
              <p className="text-xs text-slate-500">
                Initiate returns directly from your orders
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3.5 py-5 sm:pl-6">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Verified Buyer Reviews
              </p>
              <p className="text-xs text-slate-500">
                Only confirmed deliveries can rate products
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Shop by Department */}
      {filterOptions.categories.length > 0 && (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                Departments
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Shop by Category
              </h2>
            </div>
            <Link
              href="/categories"
              className="text-sm font-semibold text-sky-600 transition hover:text-sky-700"
            >
              View all &rarr;
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {filterOptions.categories.map((cat) => (
              <Link
                key={cat.name}
                href={`/categories/${encodeURIComponent(cat.name)}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md hover:shadow-slate-200/50"
              >
                <div className="flex items-center justify-between">
                  <p className="text-base font-bold capitalize text-slate-900 group-hover:text-sky-600">
                    {cat.name}
                  </p>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {cat.count}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {cat.count} {cat.count === 1 ? "item" : "items"} available
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {cat.subCategories.slice(0, 3).map((sub) => (
                    <span
                      key={sub.name}
                      className="rounded-md bg-slate-50 border border-slate-200/80 px-2 py-0.5 text-[11px] capitalize text-slate-600"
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
        <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                Editor&apos;s Picks
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                Featured Products
              </h2>
            </div>
            <Link
              href="/products"
              className="text-sm font-semibold text-sky-600 transition hover:text-sky-700"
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

      {/* Dual Department Promo Strip */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Link
            href="/categories/electronics"
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-slate-900 p-8 text-white transition hover:shadow-lg"
          >
            <div>
              <span className="inline-block rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold text-sky-300">
                Electronics &amp; Audio
              </span>
              <h3 className="mt-3 text-2xl font-bold">
                Workstation &amp; Mobile Gear
              </h3>
              <p className="mt-2 max-w-sm text-sm text-slate-300">
                High-refresh smartphones, creator laptops, and active
                noise-canceling audio built for daily performance.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-400 group-hover:text-sky-300">
              Shop Electronics <ArrowRight className="h-4 w-4" />
            </span>
          </Link>

          <Link
            href="/categories/home"
            className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 text-slate-900 transition hover:border-sky-300 hover:shadow-lg"
          >
            <div>
              <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                Home &amp; Kitchen
              </span>
              <h3 className="mt-3 text-2xl font-bold">
                Designed for Everyday Living
              </h3>
              <p className="mt-2 max-w-sm text-sm text-slate-600">
                Precision pour-over kettles, enameled cast iron cookware, and
                warm minimalist lighting for your space.
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 group-hover:text-sky-700">
              Shop Home Goods <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                Just Dropped
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                New Arrivals
              </h2>
            </div>
            <Link
              href="/products?sort=newest"
              className="text-sm font-semibold text-sky-600 transition hover:text-sky-700"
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
