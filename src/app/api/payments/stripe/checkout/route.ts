import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getSystemCapabilities } from "@/lib/env";
import { priceCartOnServer } from "@/lib/orders";
import { BRAND } from "@/config/brand";

const CheckoutSchema = z.object({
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
  if (!caps.stripeConfigured) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "Stripe is not configured yet. Add STRIPE_SECRET_KEY and NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY to enable international Stripe Checkout.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = CheckoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid cart items." }, { status: 400 });
    }

    const priced = await priceCartOnServer(parsed.data.items, "USD");
    const stripeKey = process.env.STRIPE_SECRET_KEY!;

    const params = new URLSearchParams();
    params.append("mode", "payment");
    params.append(
      "success_url",
      `${BRAND.appUrl}/checkout?stripe_session_id={CHECKOUT_SESSION_ID}`
    );
    params.append("cancel_url", `${BRAND.appUrl}/checkout?cancelled=1`);
    params.append("customer_email", session.email);
    params.append("client_reference_id", session.userId);
    params.append("metadata[items]", JSON.stringify(parsed.data.items));

    priced.items.forEach((item, idx) => {
      params.append(
        `line_items[${idx}][price_data][currency]`,
        "usd"
      );
      params.append(
        `line_items[${idx}][price_data][unit_amount]`,
        String(Math.round(item.unitPriceUsd * 100))
      );
      params.append(
        `line_items[${idx}][price_data][product_data][name]`,
        item.productName
      );
      params.append(
        `line_items[${idx}][quantity]`,
        String(item.quantity)
      );
    });

    const stripeRes = await fetch(
      "https://api.stripe.com/v1/checkout/sessions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${stripeKey}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      }
    );

    const stripeData = await stripeRes.json();
    if (!stripeRes.ok) {
      return NextResponse.json(
        {
          error:
            stripeData?.error?.message || "Failed to initialize Stripe Checkout.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({ url: stripeData.url, sessionId: stripeData.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Stripe checkout error." },
      { status: 500 }
    );
  }
}
