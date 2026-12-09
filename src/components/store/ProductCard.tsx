import Link from "next/link";
import Image from "next/image";
import { Star } from "lucide-react";
import type { IProductDTO } from "@/types";
import { formatCurrency } from "@/lib/pricing";
import { WishlistButton } from "@/components/store/WishlistButton";

export function ProductCard({ product }: { product: IProductDTO }) {
  const imageSrc = product.images[0] || "/images/logo.svg";

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <Link href={`/products/${product._id}`} className="relative block h-full w-full">
          <Image
            src={imageSrc}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <div className="absolute right-3 top-3">
          <WishlistButton productId={product._id} />
        </div>
        {product.stock === 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-slate-900/85 px-2.5 py-1 text-xs font-semibold text-white">
            Out of Stock
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span className="uppercase tracking-wider">{product.brand}</span>
          <span className="capitalize">{product.subCategory}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-sky-600"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-1.5 text-xs text-slate-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-slate-900">
            {product.rating > 0 ? product.rating.toFixed(1) : "New"}
          </span>
          <span>({product.numReviews})</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-base font-bold text-slate-900">
            {formatCurrency(product.price)}
          </span>
          <Link
            href={`/products/${product._id}`}
            className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
}
