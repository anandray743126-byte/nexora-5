"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingCart, Star, Zap } from "lucide-react";
import type { Product } from "@/types";
import { useStore } from "@/context/StoreContext";
import {
  formatPrice,
  getAvailabilityMeta,
  getDiscountPercent,
} from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, currency, isWishlisted, toggleWishlist } = useStore();
  const wishlisted = isWishlisted(product.id);

  const original =
    currency === "USD" ? product.originalPriceUsd : product.originalPriceInr;
  const discounted =
    currency === "USD"
      ? product.discountedPriceUsd
      : product.discountedPriceInr;
  const discountPct = getDiscountPercent(original, discounted);
  const avail = getAvailabilityMeta(product.availability);

  const handleBuyNow = () => {
    addToCart(product, 1);
    router.push("/checkout");
  };

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden card-hover">
      {/* Thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F8FAFC] border-b border-slate-100">
        <Link href={`/software/${product.slug}`} className="block h-full w-full">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <span className="rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#101828] shadow-xs border border-slate-200/80">
            {product.categoryName}
          </span>
          {product.isDemo && (
            <span className="rounded-md bg-[#101828]/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
              Demo Product
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            wishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className={`absolute right-3 top-3 rounded-full p-2 shadow-xs border transition-colors ${
            wishlisted
              ? "bg-rose-50 border-rose-200 text-rose-600"
              : "bg-white/95 border-slate-200 text-slate-500 hover:text-[#101828]"
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-600" : ""}`} />
        </button>

        {discountPct > 0 && (
          <span className="absolute bottom-3 left-3 rounded-md bg-[#2563EB] px-2 py-0.5 text-[11px] font-semibold text-white">
            Save {discountPct}%
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1 font-medium ${
              avail.tone === "emerald"
                ? "text-emerald-700"
                : avail.tone === "amber"
                ? "text-amber-700"
                : avail.tone === "rose"
                ? "text-rose-700"
                : "text-[#2563EB]"
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            {avail.label}
          </span>

          <span className="inline-flex items-center gap-1 font-semibold text-[#101828]">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
            <span className="font-normal text-slate-400">
              ({product.reviewCount})
            </span>
          </span>
        </div>

        <Link href={`/software/${product.slug}`} className="mt-2.5 block">
          <h3 className="text-lg font-semibold text-[#101828] group-hover:text-[#2563EB] transition-colors">
            {product.name}
          </h3>
        </Link>

        <p className="mt-1.5 text-sm text-[#344054] line-clamp-2 flex-1">
          {product.shortDescription}
        </p>

        {/* Pricing */}
        <div className="mt-4 flex items-baseline gap-2.5 border-t border-slate-100 pt-4">
          <span className="text-xl font-bold text-[#101828]">
            {formatPrice(discounted, currency)}
          </span>
          {original > discounted && (
            <span className="text-sm text-slate-400 line-through">
              {formatPrice(original, currency)}
            </span>
          )}
          <span className="ml-auto text-xs text-slate-500">
            {product.licenseInfo.duration.split(" ")[0]}
          </span>
        </div>

        {/* Actions */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={`/software/${product.slug}`}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#101828] hover:bg-[#F8FAFC] transition-colors"
          >
            View Details
          </Link>
          <button
            type="button"
            disabled={product.availability === "out_of_stock"}
            onClick={handleBuyNow}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
}
