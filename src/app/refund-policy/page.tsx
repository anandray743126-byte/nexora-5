import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Refund Policy",
};

export default function RefundPolicyPage() {
  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-[#344054]">
        <h1 className="text-3xl font-bold text-[#101828]">Refund Policy</h1>
        <p className="text-xs text-slate-500">Last updated: January 2026</p>
        <p>
          {BRAND.name} offers a 14-day refund policy on eligible software
          purchases.
        </p>
        <h2 className="text-lg font-bold text-[#101828] pt-2">
          1. Eligibility Criteria
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            Refund requests submitted within 14 days of purchase where the
            issued license key has not been activated.
          </li>
          <li>
            Duplicate accidental charges verified against gateway transaction IDs.
          </li>
          <li>
            Unresolvable software incompatibility verified with our support
            team.
          </li>
        </ul>
        <h2 className="text-lg font-bold text-[#101828] pt-2">
          2. How to Request a Refund
        </h2>
        <p>
          Email {BRAND.supportEmail} with your NEXORA order number (e.g.,
          NXR-...) and the reason for your request. Approved refunds are
          returned to your original payment method within 5&ndash;7 business
          days.
        </p>
      </div>
    </div>
  );
}
