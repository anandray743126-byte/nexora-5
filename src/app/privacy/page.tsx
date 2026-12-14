import type { Metadata } from "next";
import { BRAND } from "@/config/brand";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 text-sm leading-relaxed text-[#344054]">
        <h1 className="text-3xl font-bold text-[#101828]">Privacy Policy</h1>
        <p className="text-xs text-slate-500">Last updated: January 2026</p>
        <p>
          {BRAND.legalName} (&ldquo;{BRAND.name}&rdquo;) respects your privacy and
          processes customer information solely to deliver digital software
          licenses, verify payments, issue tax receipts, and provide technical
          support.
        </p>
        <h2 className="text-lg font-bold text-[#101828] pt-2">
          1. Information We Collect
        </h2>
        <p>
          We collect account registration details (name, email, optional company
          name), order records, license fulfillment history, and payment
          transaction references returned by Razorpay or Stripe. We never store
          raw card numbers or plain-text passwords.
        </p>
        <h2 className="text-lg font-bold text-[#101828] pt-2">
          2. Security &amp; Encryption
        </h2>
        <p>
          Passwords are salted and hashed using scrypt before storage. Session
          tokens are signed using HMAC-SHA256 and stored in HTTP-only cookies.
        </p>
        <h2 className="text-lg font-bold text-[#101828] pt-2">3. Contact</h2>
        <p>
          For privacy requests or data deletion inquiries, contact{" "}
          {BRAND.supportEmail}.
        </p>
      </div>
    </div>
  );
}
