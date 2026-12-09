import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-helpers";
import { cartSyncSchema } from "@/lib/validations/cart";
import {
  getUserCart,
  mergeAndSyncCart,
  replaceUserCart,
} from "@/lib/services/cart.service";

export async function GET() {
  try {
    const user = await requireUser();
    const cart = await getUserCart(user.id);
    return NextResponse.json(cart, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const user = await requireUser();
    const { data, errorResponse } = await parseJsonBody<{
      items?: unknown;
      mode?: "merge" | "replace";
    }>(request);
    if (errorResponse) return errorResponse;

    const parsed = cartSyncSchema.safeParse({ items: data?.items ?? [] });
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const cart =
      data?.mode === "merge"
        ? await mergeAndSyncCart(user.id, parsed.data.items)
        : await replaceUserCart(user.id, parsed.data.items);

    return NextResponse.json(cart, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
