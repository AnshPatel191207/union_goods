import Link from "next/link";
import { getFilterOptions } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  const { categories } = await getFilterOptions().catch(() => ({
    categories: [],
    brands: [],
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">All Categories</h1>
      <p className="mt-2 text-sm text-slate-600">
        Browse our catalog organized by category and subcategory.
      </p>

      {categories.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm text-slate-600">No categories available yet.</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat.name}
              className="rounded-2xl border border-slate-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <Link
                  href={`/categories/${encodeURIComponent(cat.name)}`}
                  className="text-xl font-bold capitalize text-slate-900 hover:text-sky-600"
                >
                  {cat.name}
                </Link>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                  {cat.count} items
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub.name}
                    href={`/categories/${encodeURIComponent(
                      cat.name
                    )}/${encodeURIComponent(sub.name)}`}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium capitalize text-slate-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                  >
                    {sub.name} ({sub.count})
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
