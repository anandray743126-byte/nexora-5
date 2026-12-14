import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, Lock, ShieldCheck, Users } from "lucide-react";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "About Us",
  description: `Learn about ${BRAND.name} — our mission to make genuine software procurement fast, transparent, and accessible worldwide.`,
};

export default function AboutPage() {
  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            About {BRAND.name}
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl">
            Modern software procurement for ambitious teams worldwide.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#344054]">
            {BRAND.name} was founded to remove the friction from discovering,
            licensing, and managing business software. Whether you are an
            independent developer in Bengaluru, a product design studio in
            London, or a fast-growing startup in San Francisco, you deserve
            transparent pricing, genuine licenses, and instant delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
            <ShieldCheck className="h-6 w-6 text-[#2563EB]" />
            <h2 className="mt-4 text-base font-bold text-[#101828]">
              Verified Origins
            </h2>
            <p className="mt-2 text-sm text-[#344054]">
              Zero gray-market keys. Every license is authorized and auditable.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
            <Lock className="h-6 w-6 text-[#2563EB]" />
            <h2 className="mt-4 text-base font-bold text-[#101828]">
              Payment Integrity
            </h2>
            <p className="mt-2 text-sm text-[#344054]">
              Every order undergoes server-side payment signature verification
              before digital fulfillment.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
            <Globe className="h-6 w-6 text-[#2563EB]" />
            <h2 className="mt-4 text-base font-bold text-[#101828]">
              India + Global Ready
            </h2>
            <p className="mt-2 text-sm text-[#344054]">
              Seamless INR checkout via Razorpay alongside international USD
              support through Stripe.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
            <Users className="h-6 w-6 text-[#2563EB]" />
            <h2 className="mt-4 text-base font-bold text-[#101828]">
              Centralized Vault
            </h2>
            <p className="mt-2 text-sm text-[#344054]">
              Keep every license key, receipt, and official installer organized
              in your Customer Dashboard.
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-[#101828] p-8 sm:p-10 text-white flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold">
              Ready to upgrade your software stack?
            </h2>
            <p className="mt-2 text-sm text-slate-300">
              Explore our curated software catalog or reach out to our team for
              multi-seat business licensing.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/software"
              className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Explore Software
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center rounded-xl border border-slate-700 bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              Contact Sales
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
