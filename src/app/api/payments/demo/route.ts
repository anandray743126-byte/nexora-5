import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getSystemCapabilities } from "@/lib/env";
import { fulfillVerifiedOrder } from "@/lib/orders";

const DemoSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .min(1),
  currency: z.enum(["INR", "USD"]).default("INR"),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in to run a demo checkout." },
      { status: 401 }
    );
  }

  const caps = getSystemCapabilities();
  if (!caps.demoCheckoutEnabled) {
    return NextResponse.json(
      {
        error:
          "Demo checkout is disabled. Please complete payment using Razorpay or Stripe.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = DemoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cart items for demo order." },
        { status: 400 }
      );
    }

    const demoId = `demo_pay_${crypto.randomBytes(6).toString("hex")}`;
    const result = await fulfillVerifiedOrder({
      userId: session.userId,
      customerName: session.name,
      customerEmail: session.email,
      requestedItems: parsed.data.items,
      currency: parsed.data.currency,
      paymentProvider: "demo",
      paymentId: demoId,
      gatewayOrderId: `demo_ord_${Date.now()}`,
      isDemo: true,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Demo checkout failed." },
      { status: 500 }
    );
  }
}
