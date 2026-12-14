import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getSystemCapabilities } from "@/lib/env";
import { fulfillVerifiedOrder, priceCartOnServer } from "@/lib/orders";

const VerifySchema = z.object({
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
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
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const caps = getSystemCapabilities();
  if (!caps.razorpayConfigured) {
    return NextResponse.json(
      { error: "Razorpay secret key is not configured on the server." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Missing Razorpay verification fields." },
        { status: 400 }
      );
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, items } =
      parsed.data;

    const keyId = process.env.RAZORPAY_KEY_ID!;
    const keySecret = process.env.RAZORPAY_KEY_SECRET!;

    // 1. Cryptographic HMAC-SHA256 signature verification
    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const sigA = Buffer.from(razorpay_signature, "utf8");
    const sigB = Buffer.from(expectedSignature, "utf8");
    if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 400 }
      );
    }

    // 2. Server-to-server payment status & amount verification with Razorpay API
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const paymentRes = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(
        razorpay_payment_id
      )}`,
      {
        headers: { Authorization: `Basic ${authHeader}` },
      }
    );
    const paymentInfo = await paymentRes.json();
    if (!paymentRes.ok) {
      return NextResponse.json(
        { error: "Unable to verify payment status with Razorpay." },
        { status: 502 }
      );
    }

    const priced = await priceCartOnServer(items, "INR");
    const expectedPaise = Math.round(priced.totalAmount * 100);

    if (
      paymentInfo.order_id !== razorpay_order_id ||
      Number(paymentInfo.amount) !== expectedPaise ||
      !["captured", "authorized"].includes(paymentInfo.status)
    ) {
      return NextResponse.json(
        { error: "Payment amount or status mismatch on Razorpay." },
        { status: 400 }
      );
    }

    // 3. Fulfill order and issue licenses ONLY after verified success
    const result = await fulfillVerifiedOrder({
      userId: session.userId,
      customerName: session.name,
      customerEmail: session.email,
      requestedItems: items,
      currency: "INR",
      paymentProvider: "razorpay",
      paymentId: razorpay_payment_id,
      gatewayOrderId: razorpay_order_id,
      isDemo: false,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Payment verification error.",
      },
      { status: 500 }
    );
  }
}
