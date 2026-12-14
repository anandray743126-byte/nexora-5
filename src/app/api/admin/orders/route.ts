import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-guard";
import { db } from "@/lib/db";

const OrderStatusSchema = z.object({
  orderId: z.string().min(1),
  status: z.enum(["pending", "paid", "fulfilled", "refunded", "cancelled"]),
});

export async function PATCH(req: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await req.json();
    const parsed = OrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order status update." },
        { status: 400 }
      );
    }

    const order = await db.updateOrderStatus(
      parsed.data.orderId,
      parsed.data.status
    );
    return NextResponse.json({ order });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update order." },
      { status: 500 }
    );
  }
}
