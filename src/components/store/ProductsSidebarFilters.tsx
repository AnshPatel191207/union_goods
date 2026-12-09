"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

interface CategoryOption {
  name: string;
  count: number;
  subCategories: { name: string; count: number }[];
}

export function ProductsSidebarFilters({
  categories,
  brands,
}: {
  categories: CategoryOption[];
  brands: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") || "";
  const activeSubCategory = searchParams.get("subCategory") || "";
  const activeBrand = searchParams.get("brand") || "";
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const updateParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    next.delete("page");
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
  };

  return (
    <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900">
          Filters
        </h2>
        <button
          type="button"
          onClick={() => {
            setMinPrice("");
            setMaxPrice("");
            router.push("/products");
          }}
          className="text-xs font-medium text-sky-600 hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Categories & Subcategories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Categories
        </h3>
        <ul className="mt-2 space-y-1">
          <li>
            <button
              type="button"
              onClick={() => updateParams({ category: null, subCategory: null })}
              className={`w-full rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                !activeCategory
                  ? "bg-slate-900 font-medium text-white"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              All Categories
            </button>
          </li>
          {categories.map((cat) => {
            const isCatActive = activeCategory.toLowerCase() === cat.name.toLowerCase();
            return (
              <li key={cat.name}>
                <button
                  type="button"
                  onClick={() =>
                    updateParams({ category: cat.name, subCategory: null })
                  }
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm capitalize transition ${
                    isCatActive && !activeSubCategory
                      ? "bg-slate-900 font-medium text-white"
                      : isCatActive
                      ? "bg-slate-100 font-semibold text-slate-900"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-xs opacity-70">{cat.count}</span>
                </button>
                {cat.subCategories.length > 0 && (
                  <ul className="ml-3 mt-1 space-y-0.5 border-l border-slate-200 pl-2">
                    {cat.subCategories.map((sub) => {
                      const isSubActive =
                        isCatActive &&
                        activeSubCategory.toLowerCase() === sub.name.toLowerCase();
                      return (
                        <li key={sub.name}>
                          <button
                            type="button"
                            onClick={() =>
                              updateParams({
                                category: cat.name,
                                subCategory: sub.name,
                              })
                            }
                            className={`flex w-full items-center justify-between rounded-md px-2 py-1 text-left text-xs capitalize transition ${
                              isSubActive
                                ? "bg-sky-50 font-semibold text-sky-700"
                                : "text-slate-600 hover:bg-slate-50"
                            }`}
                          >
                            <span>{sub.name}</span>
                            <span className="opacity-60">{sub.count}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      {/* Brands */}
      {brands.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Brand
          </h3>
          <select
            aria-label="Filter by brand"
            value={activeBrand}
            onChange={(e) => updateParams({ brand: e.target.value || null })}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-sky-500 focus:outline-none"
          >
            <option value="">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Price Range */}
      <form onSubmit={handlePriceApply}>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Price Range ($)
        </h3>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="number"
            min="0"
            step="1"
            placeholder="Min"
            aria-label="Minimum price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm"
          />
          <span className="text-slate-400">-</span>
          <input
            type="number"
            min="0"
            step="1"
            placeholder="Max"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="mt-2 w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100"
        >
          Apply Price
        </button>
      </form>
    </div>
  );
}
