import Link from "next/link";
import { createProductAction } from "@/actions/product.actions";
import { ProductForm } from "@/components/admin/ProductForm";

export const dynamic = "force-dynamic";

export default function NewProductPage() {
  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="text-xs font-medium text-sky-600 hover:underline"
        >
          &larr; Back to Products
        </Link>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          Add New Product
        </h1>
      </div>

      <ProductForm mode="create" onSubmitAction={createProductAction} />
    </div>
  );
}
