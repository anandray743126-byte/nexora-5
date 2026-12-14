"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  Globe,
  KeyRound,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";
import { BRAND } from "@/config/brand";
import type { License, Order } from "@/types";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function CheckoutPageInner() {
  const searchParams = useSearchParams();
  const stripeSessionId = searchParams.get("stripe_session_id");
  const cancelled = searchParams.get("cancelled");

  const {
    cart,
    cartSubtotal,
    cartSavings,
    currency,
    clearCart,
    user,
    authLoading,
    capabilities,
    notify,
  } = useStore();

  const [gateway, setGateway] = useState<"razorpay" | "stripe" | "demo">(
    "razorpay"
  );
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(
    cancelled ? "Stripe checkout was cancelled. You have not been charged." : null
  );
  const [fulfilled, setFulfilled] = useState<{
    order: Order;
    licenses: License[];
  } | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Pick sensible default gateway based on live server capabilities
  useEffect(() => {
    if (!capabilities) return;
    if (capabilities.razorpayConfigured) {
      setGateway("razorpay");
    } else if (capabilities.stripeConfigured) {
      setGateway("stripe");
    } else if (capabilities.demoCheckoutEnabled) {
      setGateway("demo");
    }
  }, [capabilities]);

  // Verify Stripe return redirect automatically
  useEffect(() => {
    if (!stripeSessionId || !user || fulfilled) return;
    setProcessing(true);
    fetch("/api/payments/stripe/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: stripeSessionId }),
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Stripe verification failed.");
        setFulfilled(data);
        clearCart();
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Stripe verification error.");
      })
      .finally(() => setProcessing(false));
  }, [stripeSessionId, user, fulfilled, clearCart]);

  const copyKey = async (id: string, key: string) => {
    await navigator.clipboard.writeText(key);
    setCopiedId(id);
    notify("License key copied.", "success");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRazorpay = async () => {
    setError(null);
    setProcessing(true);
    try {
      const items = cart.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      }));
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        setError(orderData.error || "Unable to initiate Razorpay checkout.");
        setProcessing(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setError("Failed to load Razorpay Checkout SDK.");
        setProcessing(false);
        return;
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: BRAND.name,
        description: "Verified Software Licenses",
        order_id: orderData.orderId,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
        },
        theme: { color: "#2563EB" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...response,
                items,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) {
              setError(verifyData.error || "Payment verification failed.");
            } else {
              setFulfilled(verifyData);
              clearCart();
              notify("Payment verified! Licenses issued.", "success");
            }
          } catch {
            setError("Server error while verifying Razorpay payment.");
          } finally {
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: () => {
            setProcessing(false);
          },
        },
      });

      rzp.open();
    } catch {
      setError("Network error initiating payment.");
      setProcessing(false);
    }
  };

  const handleStripe = async () => {
    setError(null);
    setProcessing(true);
    try {
      const items = cart.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      }));
      const res = await fetch("/api/payments/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || "Unable to start Stripe Checkout.");
        setProcessing(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Network error contacting Stripe.");
      setProcessing(false);
    }
  };

  const handleDemoOrder = async () => {
    setError(null);
    setProcessing(true);
    try {
      const items = cart.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
      }));
      const res = await fetch("/api/payments/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, currency }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo checkout failed.");
      } else {
        setFulfilled(data);
        clearCart();
        notify("Demo sandbox order completed.", "info");
      }
    } catch {
      setError("Network error running demo order.");
    } finally {
      setProcessing(false);
    }
  };

  const handleCheckoutSubmit = () => {
    if (gateway === "razorpay") return handleRazorpay();
    if (gateway === "stripe") return handleStripe();
    return handleDemoOrder();
  };

  // Fulfilled Order & Digital License Delivery View
  if (fulfilled) {
    return (
      <div className="bg-[#F8FAFC] min-h-[80vh] py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-10 shadow-xs space-y-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 shrink-0">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-bold text-[#101828]">
                    Order Confirmed &amp; Licenses Ready
                  </h1>
                  {fulfilled.order.isDemo && (
                    <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                      DEMO SANDBOX ORDER
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  Order Number:{" "}
                  <strong className="text-[#101828]">
                    {fulfilled.order.orderNumber}
                  </strong>{" "}
                  &bull; Paid{" "}
                  <strong className="text-[#101828]">
                    {formatPrice(
                      fulfilled.order.totalAmount,
                      fulfilled.order.currency
                    )}
                  </strong>
                </p>
              </div>
            </div>

            {fulfilled.order.isDemo && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <strong>Evaluation Mode Notice:</strong> No real money was
                charged and these license keys are marked <code>DEMO-</code>.
                Configure Razorpay or Stripe environment variables to process
                real customer payments.
              </div>
            )}

            <div className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                Your Digital Software Licenses
              </h2>
              {fulfilled.licenses.map((lic) => (
                <div
                  key={lic.id}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#101828]">
                        {lic.productName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {lic.licenseType}
                      </p>
                    </div>
                    {lic.downloadUrl && (
                      <a
                        href={lic.downloadUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </a>
                    )}
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2">
                    <code className="text-xs sm:text-sm font-mono font-semibold text-[#101828]">
                      {lic.licenseKey}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyKey(lic.id, lic.licenseKey)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                    >
                      {copiedId === lic.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy Key
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-[#101828] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <KeyRound className="h-4 w-4" />
                View in Customer Dashboard
              </Link>
              <Link
                href="/software"
                className="text-sm font-semibold text-[#2563EB] hover:underline"
              >
                Continue Browsing Software
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-[82vh] py-12">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#101828]">Secure Checkout</h1>
          <p className="mt-1 text-sm text-[#344054]">
            Server-verified digital payment and instant license key fulfillment.
          </p>
        </div>

        {cart.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-lg font-bold text-[#101828]">
              No items in checkout
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Select software from our catalog to purchase a license.
            </p>
            <Link
              href="/software"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Browse Software
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left: Account + Payment Method */}
            <div className="lg:col-span-7 space-y-6">
              {/* Step 1: Account */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6">
                <h2 className="text-base font-bold text-[#101828]">
                  1. Customer Account for License Delivery
                </h2>
                {authLoading ? (
                  <p className="mt-3 text-sm text-slate-500">
                    Checking session...
                  </p>
                ) : user ? (
                  <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/60 px-4 py-3 text-sm">
                    <div>
                      <p className="font-semibold text-[#101828]">
                        {user.name}
                      </p>
                      <p className="text-xs text-slate-600">{user.email}</p>
                    </div>
                    <span className="rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                      Signed In
                    </span>
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50/70 p-4 space-y-3">
                    <p className="text-sm text-[#101828]">
                      Sign in or create an account so your license keys and tax
                      receipts are saved securely in your Customer Dashboard.
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <Link
                        href="/login?next=/checkout"
                        className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                      >
                        Login to Continue
                      </Link>
                      <Link
                        href="/signup"
                        className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#101828] hover:bg-slate-50"
                      >
                        Create Account
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Step 2: Payment Gateway */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
                <h2 className="text-base font-bold text-[#101828]">
                  2. Select Payment Gateway
                </h2>

                {/* Razorpay Option */}
                <label
                  className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                    gateway === "razorpay"
                      ? "border-[#2563EB] bg-blue-50/40"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="gateway"
                    value="razorpay"
                    checked={gateway === "razorpay"}
                    onChange={() => setGateway("razorpay")}
                    className="mt-1 accent-[#2563EB]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-[#101828]">
                        <CreditCard className="h-4 w-4 text-[#2563EB]" />
                        Razorpay (India &mdash; UPI, Cards, Netbanking)
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          capabilities?.razorpayConfigured
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {capabilities?.razorpayConfigured
                          ? "Ready"
                          : "Keys Required"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Preferred Indian gateway in INR (₹). Verified via server
                      HMAC-SHA256 signature &amp; Razorpay API before license
                      issuance.
                    </p>
                  </div>
                </label>

                {/* Stripe Option */}
                <label
                  className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                    gateway === "stripe"
                      ? "border-[#2563EB] bg-blue-50/40"
                      : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <input
                    type="radio"
                    name="gateway"
                    value="stripe"
                    checked={gateway === "stripe"}
                    onChange={() => setGateway("stripe")}
                    className="mt-1 accent-[#2563EB]"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-[#101828]">
                        <Globe className="h-4 w-4 text-[#2563EB]" />
                        Stripe (International Cards &mdash; USD $)
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          capabilities?.stripeConfigured
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {capabilities?.stripeConfigured
                          ? "Ready"
                          : "Optional Setup"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Accepts international Visa, Mastercard, Amex &amp; Apple
                      Pay in USD.
                    </p>
                  </div>
                </label>

                {/* Clearly Marked Demo Mode */}
                {capabilities?.demoCheckoutEnabled && (
                  <label
                    className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors ${
                      gateway === "demo"
                        ? "border-amber-400 bg-amber-50/50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="gateway"
                      value="demo"
                      checked={gateway === "demo"}
                      onChange={() => setGateway("demo")}
                      className="mt-1 accent-amber-600"
                    />
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-[#101828]">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          Demo Sandbox Mode (Evaluation Only)
                        </span>
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                          NO REAL PAYMENT
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        Use when live Razorpay/Stripe credentials are not yet
                        configured. Generates a clearly flagged{" "}
                        <code>DEMO-</code> order &amp; license key for testing.
                      </p>
                    </div>
                  </label>
                )}

                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-xs font-medium text-rose-800">
                    {error}
                  </div>
                )}

                <button
                  type="button"
                  disabled={!user || processing}
                  onClick={handleCheckoutSubmit}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
                >
                  <Lock className="h-4 w-4" />
                  {processing
                    ? "Verifying Payment..."
                    : gateway === "razorpay"
                    ? "Pay Securely with Razorpay"
                    : gateway === "stripe"
                    ? "Continue to Stripe Checkout"
                    : "Complete Demo Sandbox Order"}
                </button>
              </div>
            </div>

            {/* Right: Order Summary */}
            <aside className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-5 sticky top-24">
                <h2 className="text-base font-bold text-[#101828]">
                  Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} items)
                </h2>

                <ul className="divide-y divide-slate-100">
                  {cart.map((item) => {
                    const unit =
                      gateway === "razorpay"
                        ? item.discountedPriceInr
                        : gateway === "stripe"
                        ? item.discountedPriceUsd
                        : currency === "USD"
                        ? item.discountedPriceUsd
                        : item.discountedPriceInr;
                    const displayCurr =
                      gateway === "razorpay"
                        ? "INR"
                        : gateway === "stripe"
                        ? "USD"
                        : currency;

                    return (
                      <li
                        key={item.productId}
                        className="flex items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div>
                          <p className="font-semibold text-[#101828]">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            Qty: {item.quantity} &bull; {item.licenseType}
                          </p>
                        </div>
                        <span className="font-semibold text-[#101828]">
                          {formatPrice(unit * item.quantity, displayCurr)}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
                  {cartSavings > 0 && gateway === "demo" && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Discount Savings</span>
                      <span>-{formatPrice(cartSavings, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-[#101828]">
                    <span>Total Payable</span>
                    <span>
                      {gateway === "razorpay"
                        ? formatPrice(
                            cart.reduce(
                              (s, i) => s + i.discountedPriceInr * i.quantity,
                              0
                            ),
                            "INR"
                          )
                        : gateway === "stripe"
                        ? formatPrice(
                            cart.reduce(
                              (s, i) => s + i.discountedPriceUsd * i.quantity,
                              0
                            ),
                            "USD"
                          )
                        : formatPrice(cartSubtotal, currency)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-[#F8FAFC] border border-slate-200 p-3 text-xs text-slate-600">
                  <ShieldCheck className="h-4 w-4 text-[#2563EB] shrink-0" />
                  <span>
                    Orders and license keys are created strictly after server-side
                    payment verification.
                  </span>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-[80vh] bg-[#F8FAFC]" />}>
      <CheckoutPageInner />
    </Suspense>
  );
}
