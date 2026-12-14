"use client";

import { useMemo, useState } from "react";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import type { Category, Product } from "@/types";
import { ProductCard } from "@/components/ProductCard";
import { useStore } from "@/context/StoreContext";

interface Props {
  initialProducts: Product[];
  categories: Category[];
  initialCategory?: string;
  initialSort?: string;
  initialQuery?: string;
}

export function SoftwareCatalogClient({
  initialProducts,
  categories,
  initialCategory = "all",
  initialSort = "popular",
  initialQuery = "",
}: Props) {
  const { currency } = useStore();
  const [search, setSearch] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState(initialSort);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = initialProducts.filter((p) => {
      if (category !== "all" && p.categorySlug !== category) return false;
      if (availability !== "all" && p.availability !== availability)
        return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.developer.toLowerCase().includes(q)
      );
    });

    list = [...list].sort((a, b) => {
      const priceA =
        currency === "USD" ? a.discountedPriceUsd : a.discountedPriceInr;
      const priceB =
        currency === "USD" ? b.discountedPriceUsd : b.discountedPriceInr;

      switch (sort) {
        case "price-asc":
          return priceA - priceB;
        case "price-desc":
          return priceB - priceA;
        case "rating":
          return b.rating - a.rating;
        case "newest":
          return b.createdAt.localeCompare(a.createdAt);
        case "popular":
        default:
          return b.salesCount - a.salesCount;
      }
    });

    return list;
  }, [initialProducts, search, category, availability, sort, currency]);

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setAvailability("all");
    setSort("popular");
  };

  return (
    <div className="space-y-8">
      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search software, tools, vendors..."
              aria-label="Search software catalog"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-[#101828] placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          {/* Category */}
          <div className="md:col-span-3">
            <div className="relative">
              <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by category"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="all">All Categories ({initialProducts.length})</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name} ({cat.productCount ?? 0})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Availability */}
          <div className="md:col-span-2">
            <select
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              aria-label="Filter by availability"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
            >
              <option value="all">Any Availability</option>
              <option value="instant_delivery">Instant Delivery</option>
              <option value="in_stock">In Stock</option>
              <option value="limited_seats">Limited Seats</option>
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-2">
            <div className="relative">
              <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort software"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
              >
                <option value="popular">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="newest">Newest</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              category === "all"
                ? "bg-[#101828] text-white"
                : "bg-white border border-slate-200 text-[#344054] hover:border-slate-300"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setCategory(cat.slug)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                category === cat.slug
                  ? "bg-[#2563EB] text-white"
                  : "bg-white border border-slate-200 text-[#344054] hover:border-slate-300"
              }`}
            >
              {cat.name}
            </button>
          ))}

          {(search || category !== "all" || availability !== "all") && (
            <button
              type="button"
              onClick={clearFilters}
              className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#101828]"
            >
              <X className="h-3.5 w-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <p>
          Showing <strong className="text-[#101828]">{filtered.length}</strong>{" "}
          software {filtered.length === 1 ? "product" : "products"}
        </p>
      </div>

      {/* Grid or Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] p-12 text-center">
          <p className="text-lg font-semibold text-[#101828]">
            No matching software found
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            Try adjusting your search query or clearing the category filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Show All Software
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
