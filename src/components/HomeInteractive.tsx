"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  KeyRound,
  Mail,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { HOMEPAGE_FAQS } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

export function HeroDashboardPreview() {
  return (
    <div className="relative rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xl shadow-slate-900/5">
      {/* Top Window Chrome */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          <span className="ml-2 text-xs font-medium text-slate-500">
            NEXORA License &amp; Software Console
          </span>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Instant Delivery Active
        </span>
      </div>

      {/* Metrics Row */}
      <div className="mt-5 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
          <p className="text-[11px] font-medium text-slate-500">
            Active Team Licenses
          </p>
          <p className="mt-1 text-xl font-bold text-[#101828]">24 Seats</p>
          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
            <TrendingUp className="h-3 w-3" /> 100% Verified
          </span>
        </div>
        <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5">
          <p className="text-[11px] font-medium text-[#2563EB]">
            Avg. Delivery Time
          </p>
          <p className="mt-1 text-xl font-bold text-[#101828]">&lt; 15 sec</p>
          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#2563EB]">
            <KeyRound className="h-3 w-3" /> Auto-provisioned
          </span>
        </div>
        <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
          <p className="text-[11px] font-medium text-slate-500">
            Annual Savings
          </p>
          <p className="mt-1 text-xl font-bold text-[#101828]">38%</p>
          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-600">
            <ShieldCheck className="h-3 w-3" /> Direct Deals
          </span>
        </div>
      </div>

      {/* License List */}
      <div className="mt-4 space-y-2.5">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#101828] text-white text-xs font-bold">
              NF
            </div>
            <div>
              <p className="text-sm font-semibold text-[#101828]">
                NexaFlow CRM Pro
              </p>
              <p className="text-xs text-slate-500">
                10-Seat Business License &bull; v4.2
              </p>
            </div>
          </div>
          <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
            Active
          </span>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#2563EB] text-white">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#101828]">
                SynthAI Copilot Suite
              </p>
              <p className="text-xs text-slate-500">
                Key: NXR-SYNT-9F4A-22D8
              </p>
            </div>
          </div>
          <span className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB] border border-blue-200">
            Verified
          </span>
        </div>
      </div>
    </div>
  );
}

export function FaqAccordion({
  items = HOMEPAGE_FAQS,
}: {
  items?: Array<{ question: string; answer: string }>;
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {items.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={item.question} className="px-6 py-4">
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left py-1.5"
            >
              <span className="text-base font-semibold text-[#101828]">
                {item.question}
              </span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-slate-500 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[#2563EB]" : ""
                }`}
              />
            </button>
            {isOpen && (
              <p className="mt-2.5 pb-1 text-sm leading-relaxed text-[#344054]">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function NewsletterForm() {
  const { notify } = useStore();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMessage("Please enter a valid business or personal email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMessage(data.error || "Unable to subscribe right now.");
      } else {
        setStatusMessage(
          data.alreadySubscribed
            ? "You are already subscribed to NEXORA software updates."
            : "Subscribed! Look out for new software releases and exclusive license deals."
        );
        setEmail("");
        notify("Newsletter subscription updated.", "success");
      }
    } catch {
      setErrorMessage("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-2.5" noValidate>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your work email"
            aria-label="Email address for newsletter"
            className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-[#101828] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors shrink-0"
        >
          {submitting ? "Subscribing..." : "Subscribe"}
        </button>
      </div>
      {errorMessage && (
        <p className="text-xs font-medium text-rose-600">{errorMessage}</p>
      )}
      {statusMessage && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {statusMessage}
        </p>
      )}
    </form>
  );
}
