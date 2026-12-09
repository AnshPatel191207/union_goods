import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-helpers";
import { getOrderByIdForActor } from "@/lib/services/order.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const order = await getOrderByIdForActor(id, user.id, user.role);
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
