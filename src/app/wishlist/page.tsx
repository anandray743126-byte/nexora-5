"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "@/components/ProductCard";
import type { Product } from "@/types";

export default function WishlistPage() {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, []);

  const saved = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="border-b border-slate-200 pb-6">
          <h1 className="text-3xl font-bold text-[#101828]">Saved Wishlist</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Software tools you have bookmarked for comparison or future
            purchase.
          </p>
        </div>

        {loading ? (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-80 rounded-2xl border border-slate-200 bg-[#F8FAFC] animate-pulse"
              />
            ))}
          </div>
        ) : saved.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] p-14 text-center">
            <Heart className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-lg font-bold text-[#101828]">
              No saved software yet
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Click the heart icon on any software card to bookmark it here.
            </p>
            <Link
              href="/software"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Explore Software
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {saved.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
