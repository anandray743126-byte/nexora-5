import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";
import { getSystemCapabilities } from "@/lib/env";

export const metadata: Metadata = {
  title: "Pricing & Licensing Plans",
  description:
    "Transparent software licensing tiers for freelancers, startups, and international businesses.",
};

export const dynamic = "force-dynamic";

const LICENSING_TIERS = [
  {
    name: "Individual & Freelancer",
    audience: "For solo builders, designers, and independent consultants",
    priceLabel: "Pay per software license",
    highlight: false,
    features: [
      "Single-user perpetual & annual licenses",
      "Instant license key & installer download",
      "Razorpay (UPI/Card) & Stripe international checkout",
      "14-day refund eligibility on unactivated keys",
      "Personal Customer Dashboard & invoice history",
    ],
    ctaLabel: "Browse Solo Tools",
    ctaHref: "/software",
  },
  {
    name: "Startup & SMB Teams",
    audience: "For growing startups and teams of 3–25 seats",
    priceLabel: "Up to 40% volume savings",
    highlight: true,
    features: [
      "Multi-seat CRM, AI, Productivity & Security suites",
      "Centralized license key management in one account",
      "GST-ready & international PDF tax invoices",
      "Priority onboarding & activation support",
      "Flexible seat expansion anytime",
    ],
    ctaLabel: "Explore Business Software",
    ctaHref: "/software?category=business-software",
  },
  {
    name: "Enterprise Procurement",
    audience: "For organizations requiring custom volume agreements",
    priceLabel: "Custom multi-year quotes",
    highlight: false,
    features: [
      "Dedicated licensing account manager",
      "Consolidated billing & purchase order support",
      "Compliance documentation & vendor verification",
      "Custom seat pools across multiple departments",
      "SLA-backed deployment support",
    ],
    ctaLabel: "Contact Enterprise Sales",
    ctaHref: "/contact",
  },
];

export default function PricingPage() {
  const caps = getSystemCapabilities();

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Transparent Licensing
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl">
            Simple Pricing for Every Stage of Growth
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#344054]">
            No platform subscription required to shop on NEXORA. Pay only for the
            software licenses your team needs, with verified discounts built in.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {LICENSING_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`flex flex-col justify-between rounded-2xl border p-7 ${
                tier.highlight
                  ? "border-[#2563EB] bg-[#F8FAFC] shadow-md"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#101828]">
                    {tier.name}
                  </h2>
                  {tier.highlight && (
                    <span className="rounded-full bg-[#2563EB] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm text-[#344054]">{tier.audience}</p>
                <p className="mt-5 text-2xl font-bold text-[#101828]">
                  {tier.priceLabel}
                </p>

                <ul className="mt-6 space-y-3 border-t border-slate-200 pt-6">
                  {tier.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-sm text-[#344054]"
                    >
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={tier.ctaHref}
                className={`mt-8 inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-colors ${
                  tier.highlight
                    ? "bg-[#2563EB] text-white hover:bg-blue-700"
                    : "bg-[#101828] text-white hover:bg-slate-800"
                }`}
              >
                {tier.ctaLabel}
              </Link>
            </div>
          ))}
        </div>

        {/* Live Environment & Payment Readiness Diagnostics */}
        <section
          id="setup-status"
          className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-7 sm:p-8"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-lg font-bold text-[#101828]">
              Platform Configuration Status
            </h2>
          </div>
          <p className="mt-1.5 text-sm text-[#344054]">
            Live environment variable detection so administrators can verify
            Supabase database and payment gateway readiness before accepting real
            payments.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-sm font-semibold text-[#101828]">
                <span>Supabase Database</span>
                {caps.supabaseConfigured ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {caps.supabaseConfigured
                  ? "Connected to PostgreSQL"
                  : "Local Demo Store active — configure Supabase keys"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-sm font-semibold text-[#101828]">
                <span>Razorpay (India)</span>
                {caps.razorpayConfigured ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {caps.razorpayConfigured
                  ? "Live / Test Razorpay API ready"
                  : "Configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET"}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-sm font-semibold text-[#101828]">
                <span>Stripe (International)</span>
                {caps.stripeConfigured ? (
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                ) : (
                  <AlertCircle className="h-4 w-4 text-amber-500" />
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {caps.stripeConfigured
                  ? "Stripe Checkout enabled"
                  : "Optional: add STRIPE_SECRET_KEY"}
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
