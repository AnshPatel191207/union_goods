"use server";

import { revalidatePath } from "next/cache";
import { AuthError, requireAdmin } from "@/lib/auth-helpers";
import {
  parseListInput,
  productApiSchema,
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validations/product";
import {
  createProduct,
  deleteProduct,
  ServiceError,
  updateProduct,
} from "@/lib/services/product.service";
import type { ActionResult, IProductDTO } from "@/types";

export async function createProductAction(
  values: ProductFormValues
): Promise<ActionResult<IProductDTO>> {
  try {
    await requireAdmin();

    const parsedForm = productFormSchema.safeParse(values);
    if (!parsedForm.success) {
      return {
        success: false,
        message: "Please fix the form errors.",
        fieldErrors: parsedForm.error.flatten().fieldErrors,
      };
    }

    const images = parseListInput(parsedForm.data.imagesText);
    const variants = parseListInput(parsedForm.data.variantsText, ["Standard"]);

    const parsedApi = productApiSchema.safeParse({
      name: parsedForm.data.name,
      description: parsedForm.data.description,
      price: parsedForm.data.price,
      stock: parsedForm.data.stock,
      category: parsedForm.data.category,
      subCategory: parsedForm.data.subCategory,
      brand: parsedForm.data.brand,
      images,
      variants,
      isActive: parsedForm.data.isActive,
      isFeatured: parsedForm.data.isFeatured,
    });

    if (!parsedApi.success) {
      return {
        success: false,
        message: "Invalid product data.",
        fieldErrors: parsedApi.error.flatten().fieldErrors,
      };
    }

    const product = await createProduct(parsedApi.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return {
      success: true,
      message: "Product created successfully.",
      data: product,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    console.error("[createProductAction]", error);
    return { success: false, message: "Failed to create product." };
  }
}

export async function updateProductAction(
  productId: string,
  values: ProductFormValues
): Promise<ActionResult<IProductDTO>> {
  try {
    await requireAdmin();

    const parsedForm = productFormSchema.safeParse(values);
    if (!parsedForm.success) {
      return {
        success: false,
        message: "Please fix the form errors.",
        fieldErrors: parsedForm.error.flatten().fieldErrors,
      };
    }

    const images = parseListInput(parsedForm.data.imagesText);
    const variants = parseListInput(parsedForm.data.variantsText, ["Standard"]);

    const parsedApi = productApiSchema.safeParse({
      name: parsedForm.data.name,
      description: parsedForm.data.description,
      price: parsedForm.data.price,
      stock: parsedForm.data.stock,
      category: parsedForm.data.category,
      subCategory: parsedForm.data.subCategory,
      brand: parsedForm.data.brand,
      images,
      variants,
      isActive: parsedForm.data.isActive,
      isFeatured: parsedForm.data.isFeatured,
    });

    if (!parsedApi.success) {
      return {
        success: false,
        message: "Invalid product data.",
        fieldErrors: parsedApi.error.flatten().fieldErrors,
      };
    }

    const product = await updateProduct(productId, parsedApi.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return {
      success: true,
      message: "Product updated successfully.",
      data: product,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    console.error("[updateProductAction]", error);
    return { success: false, message: "Failed to update product." };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult<{ softDeleted: boolean }>> {
  try {
    await requireAdmin();
    const res = await deleteProduct(productId);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");
    revalidatePath("/admin");

    return {
      success: true,
      message: res.softDeleted
        ? "Product has existing orders, so it was deactivated (soft-deleted) and hidden from the storefront."
        : "Product deleted permanently.",
      data: res,
    };
  } catch (error) {
    if (error instanceof AuthError || error instanceof ServiceError) {
      return { success: false, message: error.message };
    }
    console.error("[deleteProductAction]", error);
    return { success: false, message: "Failed to delete product." };
  }
}
