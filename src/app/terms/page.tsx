import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-[#344054]">
        <h1 className="text-3xl font-bold text-[#101828]">
          Terms &amp; Conditions
        </h1>
        <p className="text-xs text-slate-500">Last updated: January 2026</p>
        <p>
          By creating an account or purchasing digital licenses through{" "}
          {BRAND.name}, you agree to these Terms &amp; Conditions.
        </p>
        <h2 className="text-lg font-bold text-[#101828] pt-2">
          1. Digital License Grants
        </h2>
        <p>
          Each software product is governed by the license duration, seat count,
          and end-user license terms specified on its product detail page.
          Unauthorized redistribution or resale of license keys is prohibited.
        </p>
        <h2 className="text-lg font-bold text-[#101828] pt-2">
          2. Payment Verification
        </h2>
        <p>
          Orders are fulfilled only after successful server-side payment
          verification via Razorpay or Stripe. Clearly labeled Demo Mode orders
          are for evaluation only and do not confer live commercial rights.
        </p>
      </div>
    </div>
  );
}
