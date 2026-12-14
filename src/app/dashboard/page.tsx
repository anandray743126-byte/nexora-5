"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check,
  Copy,
  Download,
  Heart,
  KeyRound,
  Package,
  Settings,
  Shield,
  ShoppingBag,
  User as UserIcon,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";
import { ProductCard } from "@/components/ProductCard";
import type { License, Order, Product, User } from "@/types";

interface DashboardData {
  user: User;
  orders: Order[];
  licenses: License[];
  wishlistProducts: Product[];
}

type Tab = "licenses" | "orders" | "wishlist" | "profile";

export default function CustomerDashboardPage() {
  const router = useRouter();
  const { user, authLoading, refreshUser, notify } = useStore();
  const [tab, setTab] = useState<Tab>("licenses");
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [profileName, setProfileName] = useState("");
  const [profileCompany, setProfileCompany] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      router.replace("/login?next=/dashboard");
      return;
    }
    if (user) {
      fetch("/api/customer/dashboard", { cache: "no-store" })
        .then((res) => (res.ok ? res.json() : null))
        .then((payload: DashboardData | null) => {
          if (payload) {
            setData(payload);
            setProfileName(payload.user.name);
            setProfileCompany(payload.user.company || "");
          }
        })
        .finally(() => setLoading(false));
    }
  }, [authLoading, user, router]);

  const copyKey = async (id: string, key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedId(id);
      notify("License key copied to clipboard.", "success");
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      notify("Unable to copy key.", "error");
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileName,
          company: profileCompany,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Unable to update profile.", "error");
      } else {
        await refreshUser();
        setData((prev) => (prev ? { ...prev, user: json.user } : prev));
        notify("Profile updated.", "success");
      }
    } catch {
      notify("Network error while saving profile.", "error");
    } finally {
      setSavingProfile(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-64 rounded-2xl border border-slate-200 bg-[#F8FAFC] animate-pulse" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-[#F8FAFC] min-h-[82vh] py-10 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#101828] text-white font-bold text-lg">
              {data.user.name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#101828]">
                {data.user.name}
              </h1>
              <p className="text-xs text-slate-500">
                {data.user.email}
                {data.user.company ? ` • ${data.user.company}` : ""}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {data.user.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-[#2563EB] hover:bg-blue-100"
              >
                <Shield className="h-4 w-4" />
                Open Admin Dashboard
              </Link>
            )}
            <Link
              href="/software"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <ShoppingBag className="h-4 w-4" />
              Browse More Software
            </Link>
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">
              Active Software Licenses
            </p>
            <p className="mt-1 text-2xl font-bold text-[#101828]">
              {data.licenses.filter((l) => l.status === "active").length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Total Orders</p>
            <p className="mt-1 text-2xl font-bold text-[#101828]">
              {data.orders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs font-medium text-slate-500">Saved Wishlist</p>
            <p className="mt-1 text-2xl font-bold text-[#101828]">
              {data.wishlistProducts.length}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
          {[
            { id: "licenses", label: "Licenses & Downloads", icon: KeyRound },
            { id: "orders", label: "Order History", icon: Package },
            { id: "wishlist", label: "Wishlist", icon: Heart },
            { id: "profile", label: "Profile Settings", icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as Tab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#101828] text-white"
                    : "bg-white border border-slate-200 text-[#344054] hover:bg-slate-50"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Licenses & Purchased Software */}
        {tab === "licenses" && (
          <div className="space-y-4">
            {data.licenses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <KeyRound className="mx-auto h-9 w-9 text-slate-400" />
                <h2 className="mt-3 text-base font-bold text-[#101828]">
                  No software licenses yet
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Purchased software licenses and download links appear here
                  instantly after verified checkout.
                </p>
                <Link
                  href="/software"
                  className="mt-5 inline-flex rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {data.licenses.map((lic) => (
                  <div
                    key={lic.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/software/${lic.productSlug}`}
                          className="text-base font-bold text-[#101828] hover:text-[#2563EB]"
                        >
                          {lic.productName}
                        </Link>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {lic.licenseType}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {lic.isDemo && (
                          <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                            Demo Key
                          </span>
                        )}
                        <span
                          className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                            lic.status === "active"
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-rose-50 text-rose-700 border border-rose-200"
                          }`}
                        >
                          {lic.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5">
                      <code className="text-xs sm:text-sm font-mono font-semibold text-[#101828] truncate">
                        {lic.licenseKey}
                      </code>
                      <button
                        type="button"
                        onClick={() => copyKey(lic.id, lic.licenseKey)}
                        className="ml-2 inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#101828] hover:bg-slate-50 shrink-0"
                      >
                        {copiedId === lic.id ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                      <span>
                        Activations: {lic.activationsUsed}/{lic.maxActivations}
                      </span>
                      {lic.downloadUrl && (
                        <a
                          href={lic.downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB] hover:underline"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download Installer
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Order History */}
        {tab === "orders" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            {data.orders.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                You have not placed any orders yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Order</th>
                      <th className="px-5 py-3.5">Software</th>
                      <th className="px-5 py-3.5">Gateway</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.orders.map((ord) => (
                      <tr key={ord.id}>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#101828]">
                            {ord.orderNumber}
                          </p>
                          <p className="text-xs text-slate-500">
                            {new Date(ord.createdAt).toLocaleDateString()}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          {ord.items.map((item) => (
                            <div key={item.productId} className="text-xs">
                              <span className="font-medium text-[#101828]">
                                {item.productName}
                              </span>{" "}
                              &times; {item.quantity}
                            </div>
                          ))}
                        </td>
                        <td className="px-5 py-4 text-xs capitalize">
                          {ord.paymentProvider}
                          {ord.isDemo && (
                            <span className="ml-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                              DEMO
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-md bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 capitalize">
                            {ord.status}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right font-semibold text-[#101828]">
                          {formatPrice(ord.totalAmount, ord.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Wishlist */}
        {tab === "wishlist" && (
          <div>
            {data.wishlistProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                Your wishlist is empty. Click the heart icon on any software
                card to save it here.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {data.wishlistProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Profile */}
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-lg rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-base font-bold text-[#101828]">
              <UserIcon className="h-5 w-5 text-[#2563EB]" />
              Account Profile
            </div>

            <div>
              <label
                htmlFor="prof-name"
                className="block text-xs font-semibold text-[#101828] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="prof-email"
                className="block text-xs font-semibold text-[#101828] mb-1.5"
              >
                Email Address (Read-only)
              </label>
              <input
                id="prof-email"
                type="email"
                value={data.user.email}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-slate-500"
              />
            </div>

            <div>
              <label
                htmlFor="prof-company"
                className="block text-xs font-semibold text-[#101828] mb-1.5"
              >
                Company / Organization
              </label>
              <input
                id="prof-company"
                type="text"
                value={profileCompany}
                onChange={(e) => setProfileCompany(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
