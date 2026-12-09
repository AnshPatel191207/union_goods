import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-helpers";
import { getProductReviews } from "@/lib/services/review.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const reviews = await getProductReviews(id);
    return NextResponse.json({ reviews }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
