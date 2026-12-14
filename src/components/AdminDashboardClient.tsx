"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  FolderKanban,
  KeyRound,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import type {
  AvailabilityStatus,
  Category,
  License,
  Order,
  Product,
  User,
} from "@/types";
import { formatPrice } from "@/lib/format";
import { useStore } from "@/context/StoreContext";

interface OverviewResponse {
  stats: {
    totalProducts: number;
    totalCategories: number;
    totalOrders: number;
    totalCustomers: number;
    activeLicenses: number;
    revenueInr: number;
    revenueUsd: number;
  };
  products: Product[];
  categories: Category[];
  orders: Order[];
  users: User[];
  licenses: License[];
}

type AdminTab =
  | "products"
  | "categories"
  | "orders"
  | "customers"
  | "licenses";

const EMPTY_FORM = {
  name: "",
  tagline: "",
  shortDescription: "",
  description: "",
  categorySlug: "business-software",
  developer: "",
  version: "1.0.0",
  originalPriceInr: 7999,
  discountedPriceInr: 4999,
  originalPriceUsd: 99,
  discountedPriceUsd: 59,
  availability: "instant_delivery" as AvailabilityStatus,
  isFeatured: false,
  isBestSelling: false,
  isDemo: false,
  imageUrl: "/images/products/dashboard-preview.svg",
  downloadUrl: "",
  featuresText:
    "Instant license key delivery\nOfficial vendor updates\nCross-platform support",
};

export function AdminDashboardClient({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const { notify } = useStore();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<AdminTab>("products");

  // Product modal/form state
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [savingProduct, setSavingProduct] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // Category form state
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  // Manual license form state
  const [licProductId, setLicProductId] = useState("");
  const [licKeyInput, setLicKeyInput] = useState("");
  const [licUserEmail, setLicUserEmail] = useState("");
  const [licMaxAct, setLicMaxAct] = useState(1);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load admin overview.");
      const json: OverviewResponse = await res.json();
      setData(json);
      if (!licProductId && json.products[0]) {
        setLicProductId(json.products[0].id);
      }
    } catch {
      notify("Unable to load admin data.", "error");
    } finally {
      setLoading(false);
    }
  }, [notify, licProductId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Image upload failed.", "error");
      } else {
        setForm((prev) => ({ ...prev, imageUrl: json.url }));
        notify("Image uploaded successfully.", "success");
      }
    } catch {
      notify("Upload error.", "error");
    } finally {
      setUploadingImg(false);
    }
  };

  const openNewProduct = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      categorySlug: data?.categories[0]?.slug || "business-software",
    });
    setShowProductForm(true);
  };

  const openEditProduct = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      tagline: p.tagline,
      shortDescription: p.shortDescription,
      description: p.description,
      categorySlug: p.categorySlug,
      developer: p.developer,
      version: p.version,
      originalPriceInr: p.originalPriceInr,
      discountedPriceInr: p.discountedPriceInr,
      originalPriceUsd: p.originalPriceUsd,
      discountedPriceUsd: p.discountedPriceUsd,
      availability: p.availability,
      isFeatured: p.isFeatured,
      isBestSelling: p.isBestSelling,
      isDemo: p.isDemo,
      imageUrl: p.imageUrl,
      downloadUrl: p.downloadUrl,
      featuresText: p.features.join("\n"),
    });
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    const payload = {
      name: form.name,
      tagline: form.tagline,
      shortDescription: form.shortDescription,
      description: form.description,
      categorySlug: form.categorySlug,
      developer: form.developer,
      version: form.version,
      originalPriceInr: Number(form.originalPriceInr),
      discountedPriceInr: Number(form.discountedPriceInr),
      originalPriceUsd: Number(form.originalPriceUsd),
      discountedPriceUsd: Number(form.discountedPriceUsd),
      availability: form.availability,
      isFeatured: form.isFeatured,
      isBestSelling: form.isBestSelling,
      isDemo: form.isDemo,
      imageUrl: form.imageUrl,
      downloadUrl: form.downloadUrl,
      features: form.featuresText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      const url = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Failed to save software product.", "error");
      } else {
        notify(
          editingId ? "Product updated." : "New software added to catalog.",
          "success"
        );
        setShowProductForm(false);
        await loadData();
      }
    } catch {
      notify("Network error saving product.", "error");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}" from the catalog?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      notify(`Deleted ${name}.`, "info");
      await loadData();
    } else {
      notify("Unable to delete product.", "error");
    }
  };

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: catName, description: catDesc }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify(json.error || "Failed to create category.", "error");
      } else {
        setCatName("");
        setCatDesc("");
        notify("Category created.", "success");
        await loadData();
      }
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/admin/categories?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("Category removed.", "info");
      await loadData();
    }
  };

  const handleOrderStatus = async (orderId: string, status: Order["status"]) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    });
    if (res.ok) {
      notify("Order status updated.", "success");
      await loadData();
    }
  };

  const handleCreateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/licenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: licProductId,
        licenseKey: licKeyInput || undefined,
        userEmail: licUserEmail || "",
        maxActivations: Number(licMaxAct),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || "Unable to issue license.", "error");
    } else {
      setLicKeyInput("");
      setLicUserEmail("");
      notify("Software license issued.", "success");
      await loadData();
    }
  };

  const handleLicenseStatus = async (
    licenseId: string,
    status: License["status"]
  ) => {
    const res = await fetch("/api/admin/licenses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ licenseId, status }),
    });
    if (res.ok) {
      notify("License status updated.", "success");
      await loadData();
    }
  };

  const handleRoleChange = async (
    userId: string,
    role: "customer" | "admin"
  ) => {
    const res = await fetch("/api/admin/customers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    const json = await res.json();
    if (!res.ok) {
      notify(json.error || "Unable to update role.", "error");
    } else {
      notify("User role updated.", "success");
      await loadData();
    }
  };

  if (loading || !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-72 rounded-2xl border border-slate-200 bg-[#F8FAFC] animate-pulse" />
      </div>
    );
  }

  return (
    <div className="bg-[#F8FAFC] min-h-[85vh] py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-slate-200 bg-white p-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              NEXORA Operations Console
            </p>
            <h1 className="mt-1 text-2xl font-bold text-[#101828]">
              Admin Dashboard
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Signed in as {adminName} ({adminEmail})
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/software"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#101828] hover:bg-slate-50"
            >
              View Live Storefront
            </Link>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Add Software Product
            </button>
          </div>
        </div>

        {/* Sales & Platform Stats */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Revenue (INR)</span>
              <BarChart3 className="h-4 w-4 text-[#2563EB]" />
            </div>
            <p className="mt-2 text-xl font-bold text-[#101828]">
              {formatPrice(data.stats.revenueInr, "INR")}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>Revenue (USD)</span>
              <BarChart3 className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-xl font-bold text-[#101828]">
              {formatPrice(data.stats.revenueUsd, "USD")}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">Total Orders</p>
            <p className="mt-2 text-xl font-bold text-[#101828]">
              {data.stats.totalOrders}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">Active Licenses</p>
            <p className="mt-2 text-xl font-bold text-[#101828]">
              {data.stats.activeLicenses}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-xs text-slate-500">Customers / Catalog</p>
            <p className="mt-2 text-xl font-bold text-[#101828]">
              {data.stats.totalCustomers} / {data.stats.totalProducts}
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "products", label: "Products", icon: ShoppingBag },
            { id: "categories", label: "Categories", icon: FolderKanban },
            { id: "orders", label: "Orders", icon: Package },
            { id: "licenses", label: "Licenses", icon: KeyRound },
            { id: "customers", label: "Customers", icon: Users },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as AdminTab)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  tab === item.id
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

        {/* Add / Edit Product Modal Form */}
        {showProductForm && (
          <form
            onSubmit={handleSaveProduct}
            className="rounded-2xl border border-blue-200 bg-white p-6 sm:p-8 shadow-sm space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <h2 className="text-lg font-bold text-[#101828]">
                {editingId ? "Edit Software Product" : "Add New Software Product"}
              </h2>
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="text-xs font-semibold text-slate-500 hover:text-[#101828]"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Software Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Tagline *
                </label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  required
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Category *
                </label>
                <select
                  value={form.categorySlug}
                  onChange={(e) =>
                    setForm({ ...form, categorySlug: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {data.categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Developer / Publisher *
                </label>
                <input
                  type="text"
                  value={form.developer}
                  onChange={(e) =>
                    setForm({ ...form, developer: e.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Version
                </label>
                <input
                  type="text"
                  value={form.version}
                  onChange={(e) =>
                    setForm({ ...form, version: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Availability
                </label>
                <select
                  value={form.availability}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      availability: e.target.value as AvailabilityStatus,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="instant_delivery">Instant Delivery</option>
                  <option value="in_stock">In Stock</option>
                  <option value="limited_seats">Limited Seats</option>
                  <option value="out_of_stock">Out of Stock</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Original Price (INR ₹)
                </label>
                <input
                  type="number"
                  value={form.originalPriceInr}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      originalPriceInr: Number(e.target.value),
                    })
                  }
                  required
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Discounted Price (INR ₹)
                </label>
                <input
                  type="number"
                  value={form.discountedPriceInr}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      discountedPriceInr: Number(e.target.value),
                    })
                  }
                  required
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-[#101828] mb-1">
                    Orig. USD ($)
                  </label>
                  <input
                    type="number"
                    value={form.originalPriceUsd}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        originalPriceUsd: Number(e.target.value),
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101828] mb-1">
                    Sale USD ($)
                  </label>
                  <input
                    type="number"
                    value={form.discountedPriceUsd}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        discountedPriceUsd: Number(e.target.value),
                      })
                    }
                    required
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Product Image URL or Upload
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm({ ...form, imageUrl: e.target.value })
                    }
                    required
                    className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-xs font-semibold text-[#101828] hover:bg-slate-100 shrink-0">
                    <Upload className="h-3.5 w-3.5" />
                    {uploadingImg ? "Uploading..." : "Upload"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={handleUploadImage}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Installer / Download URL
                </label>
                <input
                  type="text"
                  value={form.downloadUrl}
                  onChange={(e) =>
                    setForm({ ...form, downloadUrl: e.target.value })
                  }
                  placeholder="https://downloads.yourdomain.com/app.zip"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101828] mb-1">
                Short Description *
              </label>
              <input
                type="text"
                value={form.shortDescription}
                onChange={(e) =>
                  setForm({ ...form, shortDescription: e.target.value })
                }
                required
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Detailed Description *
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Key Features (one per line)
                </label>
                <textarea
                  rows={4}
                  value={form.featuresText}
                  onChange={(e) =>
                    setForm({ ...form, featuresText: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-[#101828]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) =>
                    setForm({ ...form, isFeatured: e.target.checked })
                  }
                />
                Featured on Homepage
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isBestSelling}
                  onChange={(e) =>
                    setForm({ ...form, isBestSelling: e.target.checked })
                  }
                />
                Best Selling Section
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDemo}
                  onChange={(e) =>
                    setForm({ ...form, isDemo: e.target.checked })
                  }
                />
                Mark as Demo Product
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowProductForm(false)}
                className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-[#344054]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="rounded-xl bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {savingProduct
                  ? "Saving..."
                  : editingId
                  ? "Save Changes"
                  : "Publish Software"}
              </button>
            </div>
          </form>
        )}

        {/* TAB: PRODUCTS */}
        {tab === "products" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Software</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">INR Price</th>
                    <th className="px-5 py-3.5">USD Price</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.products.map((p) => (
                    <tr key={p.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="h-10 w-14 rounded-lg border border-slate-200 object-cover"
                          />
                          <div>
                            <p className="font-semibold text-[#101828]">
                              {p.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              v{p.version} &bull; {p.developer}
                              {p.isDemo ? " • Demo" : ""}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-xs text-[#344054]">
                        {p.categoryName}
                      </td>
                      <td className="px-5 py-4 font-semibold text-[#101828]">
                        {formatPrice(p.discountedPriceInr, "INR")}
                      </td>
                      <td className="px-5 py-4 font-semibold text-[#101828]">
                        {formatPrice(p.discountedPriceUsd, "USD")}
                      </td>
                      <td className="px-5 py-4 text-xs capitalize">
                        {p.availability.replace("_", " ")}
                      </td>
                      <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEditProduct(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-[#101828] hover:bg-slate-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(p.id, p.name)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {tab === "categories" && (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateCategory}
              className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 space-y-4 h-fit"
            >
              <h2 className="text-base font-bold text-[#101828]">
                Create Category
              </h2>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  required
                  placeholder="Cloud Analytics"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  required
                  placeholder="BI dashboards and telemetry tools..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={savingCat}
                className="w-full rounded-xl bg-[#2563EB] py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                {savingCat ? "Adding..." : "Add Category"}
              </button>
            </form>

            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white divide-y divide-slate-200">
              {data.categories.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between gap-4 p-5"
                >
                  <div>
                    <p className="font-semibold text-[#101828]">
                      {c.name}{" "}
                      <span className="ml-2 text-xs font-normal text-slate-500">
                        ({c.productCount ?? 0} products)
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {c.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(c.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label={`Delete ${c.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: ORDERS */}
        {tab === "orders" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            {data.orders.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No customer orders recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600 uppercase">
                    <tr>
                      <th className="px-5 py-3.5">Order</th>
                      <th className="px-5 py-3.5">Customer</th>
                      <th className="px-5 py-3.5">Gateway</th>
                      <th className="px-5 py-3.5">Total</th>
                      <th className="px-5 py-3.5">Status</th>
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
                            {new Date(ord.createdAt).toLocaleString()}
                          </p>
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-medium text-[#101828]">
                            {ord.customerName}
                          </p>
                          <p className="text-xs text-slate-500">
                            {ord.customerEmail}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs capitalize">
                          {ord.paymentProvider}
                          {ord.isDemo && " (Demo)"}
                        </td>
                        <td className="px-5 py-4 font-semibold text-[#101828]">
                          {formatPrice(ord.totalAmount, ord.currency)}
                        </td>
                        <td className="px-5 py-4">
                          <select
                            value={ord.status}
                            onChange={(e) =>
                              handleOrderStatus(
                                ord.id,
                                e.target.value as Order["status"]
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#101828]"
                          >
                            <option value="pending">pending</option>
                            <option value="paid">paid</option>
                            <option value="fulfilled">fulfilled</option>
                            <option value="refunded">refunded</option>
                            <option value="cancelled">cancelled</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB: LICENSES */}
        {tab === "licenses" && (
          <div className="space-y-6">
            <form
              onSubmit={handleCreateLicense}
              className="rounded-2xl border border-slate-200 bg-white p-6 grid grid-cols-1 gap-4 sm:grid-cols-5 items-end"
            >
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Software Product
                </label>
                <select
                  value={licProductId}
                  onChange={(e) => setLicProductId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {data.products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Custom Key (Optional)
                </label>
                <input
                  type="text"
                  value={licKeyInput}
                  onChange={(e) => setLicKeyInput(e.target.value)}
                  placeholder="Auto-generate"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101828] mb-1">
                  Assign Email (Optional)
                </label>
                <input
                  type="email"
                  value={licUserEmail}
                  onChange={(e) => setLicUserEmail(e.target.value)}
                  placeholder="customer@company.com"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  min={1}
                  value={licMaxAct}
                  onChange={(e) => setLicMaxAct(Number(e.target.value))}
                  aria-label="Max activations"
                  className="w-16 rounded-xl border border-slate-300 px-2 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Issue Key
                </button>
              </div>
            </form>

            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              {data.licenses.length === 0 ? (
                <div className="p-12 text-center text-sm text-slate-500">
                  No licenses generated yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600 uppercase">
                      <tr>
                        <th className="px-5 py-3.5">License Key</th>
                        <th className="px-5 py-3.5">Software</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {data.licenses.map((lic) => (
                        <tr key={lic.id}>
                          <td className="px-5 py-4 font-mono text-xs font-semibold text-[#101828]">
                            {lic.licenseKey}
                          </td>
                          <td className="px-5 py-4 text-xs text-[#344054]">
                            {lic.productName}
                          </td>
                          <td className="px-5 py-4 text-xs capitalize">
                            {lic.status}
                          </td>
                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                handleLicenseStatus(
                                  lic.id,
                                  lic.status === "revoked"
                                    ? "active"
                                    : "revoked"
                                )
                              }
                              className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-[#101828] hover:bg-slate-50"
                            >
                              {lic.status === "revoked"
                                ? "Reactivate"
                                : "Revoke"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: CUSTOMERS */}
        {tab === "customers" && (
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-[#F8FAFC] text-xs font-semibold text-slate-600 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Company</th>
                    <th className="px-5 py-3.5">Orders</th>
                    <th className="px-5 py-3.5">Role</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {data.users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-5 py-4 font-semibold text-[#101828]">
                        {u.name}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-600">
                        {u.email}
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {u.company || "—"}
                      </td>
                      <td className="px-5 py-4 text-xs font-semibold text-[#101828]">
                        {data.orders.filter((o) => o.userId === u.id).length}
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            handleRoleChange(
                              u.id,
                              e.target.value as "customer" | "admin"
                            )
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#101828]"
                        >
                          <option value="customer">customer</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
