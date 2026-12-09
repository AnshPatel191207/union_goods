import { z } from "zod";

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(160, "Product name cannot exceed 160 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(4000, "Description cannot exceed 4000 characters"),
  price: z.coerce
    .number({ message: "Price must be a valid number" })
    .min(0.01, "Price must be greater than 0"),
  stock: z.coerce
    .number({ message: "Stock must be a valid number" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .transform((v) => v.toLowerCase()),
  subCategory: z
    .string()
    .trim()
    .min(2, "Subcategory is required")
    .transform((v) => v.toLowerCase()),
  brand: z.string().trim().min(1, "Brand is required"),
  imagesText: z
    .string()
    .trim()
    .min(1, "At least one image URL or path is required"),
  variantsText: z.string().trim().optional(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const productApiSchema = z.object({
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().min(10).max(4000),
  price: z.coerce.number().min(0.01),
  stock: z.coerce.number().int().min(0),
  category: z
    .string()
    .trim()
    .min(2)
    .transform((v) => v.toLowerCase()),
  subCategory: z
    .string()
    .trim()
    .min(2)
    .transform((v) => v.toLowerCase()),
  brand: z.string().trim().min(1),
  images: z.array(z.string().trim().min(1)).min(1, "At least one image is required"),
  variants: z.array(z.string().trim().min(1)).default(["Standard"]),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const productPatchSchema = productApiSchema.partial();

export type ProductFormValues = z.input<typeof productFormSchema>;
export type ProductApiInput = z.infer<typeof productApiSchema>;

export function parseListInput(text: string | undefined, fallback: string[] = []): string[] {
  if (!text) return fallback;
  const items = text
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length > 0 ? items : fallback;
}
