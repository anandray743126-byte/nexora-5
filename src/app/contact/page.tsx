"use client";

import { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone, Send } from "lucide-react";
import { BRAND } from "@/config/brand";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }
    if (subject.trim().length < 3 || message.trim().length < 10) {
      setError("Please enter a subject and a message (minimum 10 characters).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim() || undefined,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send your message.");
      } else {
        setSent(true);
        setName("");
        setEmail("");
        setCompany("");
        setSubject("");
        setMessage("");
      }
    } catch {
      setError("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Contact &amp; Support
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl">
            Get in Touch with {BRAND.name}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#344054]">
            Need help with software licensing, enterprise quotes, or order
            verification? Our team responds within one business day.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-[#2563EB]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#101828]">
                    Customer Support
                  </h2>
                  <p className="mt-0.5 text-sm text-[#344054]">
                    {BRAND.supportEmail}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-[#2563EB]">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#101828]">
                    Volume &amp; Enterprise Sales
                  </h2>
                  <p className="mt-0.5 text-sm text-[#344054]">
                    {BRAND.salesEmail}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-[#2563EB]">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#101828]">Phone</h2>
                  <p className="mt-0.5 text-sm text-[#344054]">{BRAND.phone}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="rounded-lg bg-white border border-slate-200 p-2.5 text-[#2563EB]">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#101828]">Office</h2>
                  <p className="mt-0.5 text-sm text-[#344054]">
                    {BRAND.address}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-5"
              noValidate
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#101828] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Priya Sharma"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold text-[#101828] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="priya@company.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-company"
                    className="block text-xs font-semibold text-[#101828] mb-1.5"
                  >
                    Company (Optional)
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme Technologies"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block text-xs font-semibold text-[#101828] mb-1.5"
                  >
                    Subject *
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Team licensing inquiry"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold text-[#101828] mb-1.5"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your software requirements or order number..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
                  required
                />
              </div>

              {error && (
                <p className="rounded-lg bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                  {error}
                </p>
              )}

              {sent && (
                <p className="flex items-center gap-2 rounded-lg bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Message received! Our support team will follow up shortly.
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                <Send className="h-4 w-4" />
                {submitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
