import { Suspense } from "react";
import { getFilterOptions } from "@/lib/services/product.service";
import { ProductsSidebarFilters } from "@/components/store/ProductsSidebarFilters";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const filterOptions = await getFilterOptions().catch(() => ({
    categories: [],
    brands: [],
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className="lg:col-span-1">
          <Suspense
            fallback={
              <div className="h-72 animate-pulse rounded-2xl bg-slate-200" />
            }
          >
            <ProductsSidebarFilters
              categories={filterOptions.categories}
              brands={filterOptions.brands}
            />
          </Suspense>
        </aside>
        <div className="lg:col-span-3">{children}</div>
      </div>
    </div>
  );
}
