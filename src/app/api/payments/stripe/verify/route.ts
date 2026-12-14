import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getSystemCapabilities } from "@/lib/env";
import { fulfillVerifiedOrder } from "@/lib/orders";

const VerifyStripeSchema = z.object({
  sessionId: z.string().min(5),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const caps = getSystemCapabilities();
  if (!caps.stripeConfigured) {
    return NextResponse.json(
      { error: "Stripe is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = VerifyStripeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid session ID." }, { status: 400 });
    }

    const stripeKey = process.env.STRIPE_SECRET_KEY!;
    const res = await fetch(
      `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(
        parsed.data.sessionId
      )}`,
      {
        headers: { Authorization: `Bearer ${stripeKey}` },
      }
    );
    const stripeSession = await res.json();

    if (
      !res.ok ||
      stripeSession.payment_status !== "paid" ||
      stripeSession.client_reference_id !== session.userId
    ) {
      return NextResponse.json(
        { error: "Stripe payment has not been verified as paid." },
        { status: 400 }
      );
    }

    const items = JSON.parse(stripeSession.metadata?.items || "[]");
    const result = await fulfillVerifiedOrder({
      userId: session.userId,
      customerName: session.name,
      customerEmail: session.email,
      requestedItems: items,
      currency: "USD",
      paymentProvider: "stripe",
      paymentId: stripeSession.payment_intent || stripeSession.id,
      gatewayOrderId: stripeSession.id,
      isDemo: false,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Stripe verification failed." },
      { status: 500 }
    );
  }
}
