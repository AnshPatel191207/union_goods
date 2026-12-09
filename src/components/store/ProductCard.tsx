import Link from "next/link";
import Image from "next/image";
import { Star, ArrowUpRight } from "lucide-react";
import type { IProductDTO } from "@/types";
import { formatCurrency } from "@/lib/pricing";
import { WishlistButton } from "@/components/store/WishlistButton";

export function ProductCard({ product }: { product: IProductDTO }) {
  const imageSrc = product.images[0] || "/images/logo.svg";

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/60">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <Link href={`/products/${product._id}`} className="relative block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="absolute right-3 top-3 z-10">
          <WishlistButton productId={product._id} />
        </div>
        {product.stock === 0 ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            Out of Stock
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500/95 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            Only {product.stock} left
          </span>
        ) : product.isFeatured ? (
          <span className="absolute left-3 top-3 rounded-full bg-sky-600/95 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
          <span className="uppercase tracking-wider">{product.brand}</span>
          <span className="capitalize rounded bg-slate-100 px-1.5 py-0.5 text-slate-600">
            {product.subCategory}
          </span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-slate-900 transition group-hover:text-sky-600"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-semibold text-slate-900">
            {product.rating > 0 ? product.rating.toFixed(1) : "New"}
          </span>
          <span className="text-slate-400">({product.numReviews})</span>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3.5 mt-4">
          <span className="text-base font-bold tabular-nums text-slate-900">
            {formatCurrency(product.price)}
          </span>
          <Link
            href={`/products/${product._id}`}
            className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-600"
          >
            View
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
