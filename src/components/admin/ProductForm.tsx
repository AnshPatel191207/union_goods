"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Plus, Upload, X } from "lucide-react";
import {
  parseListInput,
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/product";
import type { ActionResult, IProductDTO } from "@/types";

export function ProductForm({
  mode,
  initialProduct,
  onSubmitAction,
}: {
  mode: "create" | "edit";
  initialProduct?: IProductDTO;
  onSubmitAction: (
    values: ProductFormValues
  ) => Promise<ActionResult<IProductDTO>>;
}) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);

  const initialImages = initialProduct?.images?.length
    ? initialProduct.images
    : [];

  const [images, setImages] = useState<string[]>(initialImages);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialProduct?.name ?? "",
      description: initialProduct?.description ?? "",
      price: initialProduct?.price ?? 0,
      stock: initialProduct?.stock ?? 0,
      category: initialProduct?.category ?? "",
      subCategory: initialProduct?.subCategory ?? "",
      brand: initialProduct?.brand ?? "",
      imagesText: initialImages.join(", "),
      variantsText: initialProduct?.variants.join(", ") ?? "Standard",
      isActive: initialProduct?.isActive ?? true,
      isFeatured: initialProduct?.isFeatured ?? false,
    },
  });

  const syncImages = (nextImages: string[]) => {
    setImages(nextImages);
    setValue("imagesText", nextImages.join(", "), { shouldValidate: true });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles || selectedFiles.length === 0) return;

    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      Array.from(selectedFiles).forEach((file) => {
        formData.append("files", file);
      });

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadError(data.error || "Failed to upload image(s).");
        return;
      }

      const newUrls = Array.isArray(data.urls) ? (data.urls as string[]) : [];
      syncImages([...images, ...newUrls]);
    } catch {
      setUploadError("Network error while uploading image(s).");
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleAddUrl = () => {
    const parsed = parseListInput(urlInput);
    if (parsed.length === 0) return;
    syncImages([...images, ...parsed]);
    setUrlInput("");
  };

  const handleRemoveImage = (index: number) => {
    syncImages(images.filter((_, idx) => idx !== index));
  };

  const onSubmit = (values: ProductFormValues) => {
    setServerError(null);
    startTransition(async () => {
      const res = await onSubmitAction(values);
      if (!res.success) {
        setServerError(res.message);
        return;
      }
      router.push("/admin/products");
      router.refresh();
    });
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="prod-name"
            className="block text-sm font-medium text-slate-700"
          >
            Product Name
          </label>
          <input
            id="prod-name"
            type="text"
            {...register("name")}
            aria-describedby={errors.name ? "err-prod-name" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.name && (
            <p
              id="err-prod-name"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-brand"
            className="block text-sm font-medium text-slate-700"
          >
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            aria-describedby={errors.brand ? "err-prod-brand" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.brand && (
            <p
              id="err-prod-brand"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="prod-description"
          className="block text-sm font-medium text-slate-700"
        >
          Description
        </label>
        <textarea
          id="prod-description"
          rows={4}
          {...register("description")}
          aria-describedby={errors.description ? "err-prod-desc" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
        />
        {errors.description && (
          <p
            id="err-prod-desc"
            role="alert"
            className="mt-1 text-xs text-rose-600"
          >
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div>
          <label
            htmlFor="prod-price"
            className="block text-sm font-medium text-slate-700"
          >
            Price ($)
          </label>
          <input
            id="prod-price"
            type="number"
            step="0.01"
            {...register("price")}
            aria-describedby={errors.price ? "err-prod-price" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.price && (
            <p
              id="err-prod-price"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-stock"
            className="block text-sm font-medium text-slate-700"
          >
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            step="1"
            {...register("stock")}
            aria-describedby={errors.stock ? "err-prod-stock" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.stock && (
            <p
              id="err-prod-stock"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-category"
            className="block text-sm font-medium text-slate-700"
          >
            Category
          </label>
          <input
            id="prod-category"
            type="text"
            placeholder="electronics"
            {...register("category")}
            aria-describedby={errors.category ? "err-prod-cat" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.category && (
            <p
              id="err-prod-cat"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="prod-subCategory"
            className="block text-sm font-medium text-slate-700"
          >
            Subcategory
          </label>
          <input
            id="prod-subCategory"
            type="text"
            placeholder="mobile"
            {...register("subCategory")}
            aria-describedby={errors.subCategory ? "err-prod-sub" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          {errors.subCategory && (
            <p
              id="err-prod-sub"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {errors.subCategory.message}
            </p>
          )}
        </div>
      </div>

      {/* Product Images: Device Upload + URL */}
      <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="prod-images-file"
            className="block text-sm font-medium text-slate-700"
          >
            Product Images (Upload from device or paste URL)
          </label>
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Upload from Device"}
          </button>
          <input
            ref={fileInputRef}
            id="prod-images-file"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Or paste an image URL (https://...)"
            aria-label="Image URL"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddUrl}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Add URL
          </button>
        </div>

        <input type="hidden" {...register("imagesText")} />

        {uploadError && (
          <p role="alert" className="text-xs text-rose-600">
            {uploadError}
          </p>
        )}
        {errors.imagesText && (
          <p
            id="err-prod-images"
            role="alert"
            className="text-xs text-rose-600"
          >
            {errors.imagesText.message}
          </p>
        )}

        {images.length > 0 && (
          <div className="grid grid-cols-3 gap-3 pt-1 sm:grid-cols-5">
            {images.map((src, idx) => (
              <div
                key={`${src}-${idx}`}
                className="group relative aspect-square overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <Image
                  src={src}
                  alt={`Product preview ${idx + 1}`}
                  fill
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveImage(idx)}
                  aria-label={`Remove image ${idx + 1}`}
                  className="absolute right-1 top-1 rounded-full bg-slate-900/80 p-1 text-white opacity-90 hover:bg-rose-600"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <label
          htmlFor="prod-variants"
          className="block text-sm font-medium text-slate-700"
        >
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          type="text"
          placeholder="Standard, Black, Silver"
          {...register("variantsText")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            {...register("isActive")}
            className="h-4 w-4 rounded border-slate-300"
          />
          Active (visible on storefront)
        </label>

        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            {...register("isFeatured")}
            className="h-4 w-4 rounded border-slate-300"
          />
          Featured on Home page
        </label>
      </div>

      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={isPending || uploading}
          className="rounded-xl bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isPending
            ? "Saving..."
            : mode === "create"
            ? "Create Product"
            : "Update Product"}
        </button>
        <button
          type="button"
          onClick={() => router.push("/admin/products")}
          className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
