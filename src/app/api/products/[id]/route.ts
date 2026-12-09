import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { productApiSchema, productPatchSchema } from "@/lib/validations/product";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const product = await getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const { data, errorResponse } = await parseJsonBody(request);
    if (errorResponse) return errorResponse;

    const parsed = productApiSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updateProduct(id, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const { data, errorResponse } = await parseJsonBody(request);
    if (errorResponse) return errorResponse;

    const parsed = productPatchSchema.safeParse(data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updateProduct(id, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    await deleteProduct(id);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);

    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
