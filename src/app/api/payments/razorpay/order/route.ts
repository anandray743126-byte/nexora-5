import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getSystemCapabilities } from "@/lib/env";
import { priceCartOnServer } from "@/lib/orders";

const OrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().min(1).max(25),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Please sign in before starting checkout." },
      { status: 401 }
    );
  }

  const caps = getSystemCapabilities();
  if (!caps.razorpayConfigured) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to your environment variables, or use Demo Sandbox Checkout if enabled.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = OrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid cart items." },
        { status: 400 }
      );
    }

    const priced = await priceCartOnServer(parsed.data.items, "INR");
    const amountInPaise = Math.round(priced.totalAmount * 100);

    const keyId = process.env.RAZORPAY_KEY_ID!;
    const keySecret = process.env.RAZORPAY_KEY_SECRET!;
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");

    const rpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: `nxr_${Date.now()}`,
        notes: {
          userId: session.userId,
          customerEmail: session.email,
        },
      }),
    });

    const rpData = await rpRes.json();
    if (!rpRes.ok) {
      return NextResponse.json(
        {
          error:
            rpData?.error?.description ||
            "Failed to create Razorpay order on gateway.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      orderId: rpData.id,
      amount: rpData.amount,
      currency: rpData.currency,
      keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || keyId,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Order creation failed." },
      { status: 500 }
    );
  }
}
