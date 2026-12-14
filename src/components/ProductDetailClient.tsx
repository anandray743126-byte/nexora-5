"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Cpu,
  Globe,
  HardDrive,
  Heart,
  KeyRound,
  Monitor,
  ShieldCheck,
  ShoppingCart,
  Star,
  Zap,
} from "lucide-react";
import type { Product, Review } from "@/types";
import { useStore } from "@/context/StoreContext";
import {
  formatPrice,
  getAvailabilityMeta,
  getDiscountPercent,
} from "@/lib/format";
import { FaqAccordion } from "@/components/HomeInteractive";

interface Props {
  product: Product;
  initialReviews: Review[];
}

export function ProductDetailClient({ product, initialReviews }: Props) {
  const router = useRouter();
  const { addToCart, currency, isWishlisted, toggleWishlist, user, notify } =
    useStore();

  const gallery =
    product.galleryUrls.length > 0 ? product.galleryUrls : [product.imageUrl];
  const [selectedImg, setSelectedImg] = useState(gallery[0]);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<Review[]>(initialReviews);

  // Review form state
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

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
    addToCart(product, quantity);
    router.push("/checkout");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      notify("Please sign in to submit a software review.", "info");
      router.push(`/login?next=/software/${product.slug}`);
      return;
    }
    if (title.trim().length < 3 || comment.trim().length < 10) {
      notify("Please enter a short headline and detailed review.", "error");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          rating,
          title: title.trim(),
          comment: comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Failed to post review.", "error");
      } else {
        setReviews((prev) => [data.review, ...prev]);
        setTitle("");
        setComment("");
        notify("Thank you! Your review has been published.", "success");
      }
    } catch {
      notify("Network error while submitting review.", "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="space-y-16">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
        <Link href="/" className="hover:text-[#101828]">
          Home
        </Link>
        <span>/</span>
        <Link href="/software" className="hover:text-[#101828]">
          All Software
        </Link>
        <span>/</span>
        <Link
          href={`/software?category=${product.categorySlug}`}
          className="hover:text-[#101828]"
        >
          {product.categoryName}
        </Link>
        <span>/</span>
        <span className="font-medium text-[#101828]">{product.name}</span>
      </nav>

      {/* Top Product Overview Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Product Images */}
        <div className="lg:col-span-6 space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC]">
            <img
              src={selectedImg}
              alt={product.name}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
          {gallery.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {gallery.map((imgUrl, index) => (
                <button
                  key={`${imgUrl}-${index}`}
                  type="button"
                  onClick={() => setSelectedImg(imgUrl)}
                  className={`overflow-hidden rounded-xl border-2 transition-all shrink-0 ${
                    selectedImg === imgUrl
                      ? "border-[#2563EB]"
                      : "border-slate-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} preview ${index + 1}`}
                    className="h-16 w-24 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Title, Pricing & Purchase Box */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/software?category=${product.categorySlug}`}
              className="rounded-md bg-[#F8FAFC] border border-slate-200 px-2.5 py-1 text-xs font-semibold text-[#101828] hover:border-slate-300"
            >
              {product.categoryName}
            </Link>
            {product.isDemo && (
              <span className="rounded-md bg-[#101828] px-2.5 py-1 text-xs font-semibold text-white">
                Demo Product Listing
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold ${
                avail.tone === "emerald"
                  ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  : avail.tone === "amber"
                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                  : avail.tone === "rose"
                  ? "bg-rose-50 text-rose-700 border border-rose-200"
                  : "bg-blue-50 text-[#2563EB] border border-blue-200"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              {avail.label}
            </span>
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-base font-medium text-[#2563EB]">
              {product.tagline}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#101828]">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
                <span className="font-normal text-slate-500">
                  ({product.reviewCount + Math.max(0, reviews.length - initialReviews.length)} reviews)
                </span>
              </span>
              <span>&bull;</span>
              <span>By {product.developer}</span>
              <span>&bull;</span>
              <span>Version {product.version}</span>
            </div>
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-[#344054]">
            {product.description}
          </p>

          {/* Pricing Card */}
          <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold text-[#101828]">
                    {formatPrice(discounted, currency)}
                  </span>
                  {original > discounted && (
                    <span className="text-lg text-slate-400 line-through">
                      {formatPrice(original, currency)}
                    </span>
                  )}
                  {discountPct > 0 && (
                    <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      {discountPct}% OFF
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {product.licenseInfo.type} &bull; {product.licenseInfo.delivery}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="qty-select"
                  className="text-xs font-semibold text-slate-600"
                >
                  Licenses:
                </label>
                <select
                  id="qty-select"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-[#101828]"
                >
                  {[1, 2, 3, 5, 10].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <button
                type="button"
                disabled={product.availability === "out_of_stock"}
                onClick={handleBuyNow}
                className="sm:col-span-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-slate-300 transition-colors"
              >
                Buy Now
              </button>
              <button
                type="button"
                disabled={product.availability === "out_of_stock"}
                onClick={() => addToCart(product, quantity)}
                className="sm:col-span-5 inline-flex items-center justify-center gap-2 rounded-xl border border-[#101828] bg-[#101828] px-5 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:bg-slate-300 transition-colors"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Toggle wishlist"
                className={`sm:col-span-2 inline-flex items-center justify-center rounded-xl border px-3 py-3.5 transition-colors ${
                  wishlisted
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${wishlisted ? "fill-rose-600" : ""}`}
                />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                Server-verified payment &amp; instant key delivery
              </span>
              <span className="inline-flex items-center gap-1.5">
                <KeyRound className="h-4 w-4 text-[#2563EB]" />
                14-day refund eligibility
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Features & Benefits + License Info + System Requirements */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Features */}
        <section className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white p-7">
          <h2 className="text-xl font-bold text-[#101828]">
            Key Features &amp; Benefits
          </h2>
          <ul className="mt-5 space-y-3.5">
            {product.features.map((feat) => (
              <li key={feat} className="flex items-start gap-3 text-sm text-[#344054]">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* License & System Requirements */}
        <div className="lg:col-span-6 space-y-6">
          <section className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-7">
            <h2 className="text-xl font-bold text-[#101828]">
              License Information
            </h2>
            <dl className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 text-sm">
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  License Type
                </dt>
                <dd className="mt-0.5 font-semibold text-[#101828]">
                  {product.licenseInfo.type}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Duration</dt>
                <dd className="mt-0.5 font-semibold text-[#101828]">
                  {product.licenseInfo.duration}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">
                  Devices / Seats
                </dt>
                <dd className="mt-0.5 font-semibold text-[#101828]">
                  {product.licenseInfo.devices}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500">Updates</dt>
                <dd className="mt-0.5 font-semibold text-[#101828]">
                  {product.licenseInfo.updates}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-7">
            <h2 className="text-xl font-bold text-[#101828]">
              System Requirements
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Monitor className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Operating System
                  </dt>
                  <dd className="text-[#101828]">
                    {product.systemRequirements.os}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Cpu className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Processor &amp; Memory
                  </dt>
                  <dd className="text-[#101828]">
                    {product.systemRequirements.processor} &bull;{" "}
                    {product.systemRequirements.memory}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <HardDrive className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">Storage</dt>
                  <dd className="text-[#101828]">
                    {product.systemRequirements.storage}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Globe className="h-4 w-4 text-[#2563EB] shrink-0 mt-1" />
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Connectivity
                  </dt>
                  <dd className="text-[#101828]">
                    {product.systemRequirements.internet}
                  </dd>
                </div>
              </div>
            </dl>
          </section>
        </div>
      </div>

      {/* Product FAQs */}
      {product.faqs.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-[#101828] mb-5">
            Product Questions &amp; Answers
          </h2>
          <FaqAccordion items={product.faqs} />
        </section>
      )}

      {/* Customer Reviews */}
      <section className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-bold text-[#101828]">
            Customer Reviews ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] p-8 text-center text-sm text-slate-500">
              No reviews yet for {product.name}. Be the first to share your
              experience!
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < rev.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-slate-200"
                          }`}
                        />
                      ))}
                    </div>
                    {rev.isSample && (
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                        Sample Review
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#101828]">
                    {rev.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#344054]">
                    {rev.comment}
                  </p>
                  <p className="mt-3 text-xs font-medium text-slate-500">
                    {rev.authorName} &mdash; {rev.authorRole}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Write Review Form */}
        <div className="lg:col-span-5">
          <form
            onSubmit={handleReviewSubmit}
            className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-4"
          >
            <h3 className="text-lg font-bold text-[#101828]">Write a Review</h3>
            <p className="text-xs text-slate-500">
              Share feedback on installation, workflow speed, and support.
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#101828] mb-1.5">
                Rating
              </label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= rating
                          ? "fill-amber-400 text-amber-400"
                          : "text-slate-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="rev-title"
                className="block text-xs font-semibold text-[#101828] mb-1"
              >
                Headline
              </label>
              <input
                id="rev-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Summarize your experience"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
                required
              />
            </div>

            <div>
              <label
                htmlFor="rev-comment"
                className="block text-xs font-semibold text-[#101828] mb-1"
              >
                Review Details
              </label>
              <textarea
                id="rev-comment"
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="How does this software help your team?"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#101828] focus:border-[#2563EB] focus:outline-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submittingReview}
              className="w-full rounded-xl bg-[#101828] px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
            >
              {submittingReview
                ? "Publishing..."
                : user
                ? "Submit Review"
                : "Sign in to Submit Review"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
