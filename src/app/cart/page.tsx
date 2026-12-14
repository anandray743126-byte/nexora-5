"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const {
    cart,
    cartSubtotal,
    cartSavings,
    currency,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useStore();

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-[#101828]">Shopping Cart</h1>
            <p className="mt-1 text-sm text-slate-500">
              Review your software licenses before secure checkout.
            </p>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="text-xs font-semibold text-slate-500 hover:text-rose-600"
            >
              Clear cart
            </button>
          )}
        </div>

        {cart.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-slate-300 bg-[#F8FAFC] p-14 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-slate-400" />
            <h2 className="mt-4 text-lg font-bold text-[#101828]">
              Your cart is empty
            </h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Add software tools or business suites from our catalog to get
              started.
            </p>
            <Link
              href="/software"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Browse Software
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const unitPrice =
                  currency === "USD"
                    ? item.discountedPriceUsd
                    : item.discountedPriceInr;
                const origPrice =
                  currency === "USD"
                    ? item.originalPriceUsd
                    : item.originalPriceInr;
                return (
                  <div
                    key={item.productId}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-20 w-28 rounded-xl border border-slate-200 bg-[#F8FAFC] object-cover shrink-0"
                      />
                      <div>
                        <Link
                          href={`/software/${item.slug}`}
                          className="text-base font-bold text-[#101828] hover:text-[#2563EB]"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.categoryName} &bull; {item.licenseType}
                        </p>
                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-sm font-semibold text-[#101828]">
                            {formatPrice(unitPrice, currency)}
                          </span>
                          {origPrice > unitPrice && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatPrice(origPrice, currency)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5">
                      <div className="inline-flex items-center rounded-xl border border-slate-200 bg-[#F8FAFC]">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity - 1)
                          }
                          className="p-2 text-slate-600 hover:text-[#101828]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="px-3 text-sm font-semibold text-[#101828]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.productId, item.quantity + 1)
                          }
                          className="p-2 text-slate-600 hover:text-[#101828]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="text-right min-w-[90px]">
                        <p className="text-base font-bold text-[#101828]">
                          {formatPrice(unitPrice * item.quantity, currency)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.productId)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 space-y-4 sticky top-24">
                <h2 className="text-lg font-bold text-[#101828]">
                  Order Summary
                </h2>
                <div className="space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                  <div className="flex justify-between text-[#344054]">
                    <span>Subtotal</span>
                    <span>
                      {formatPrice(cartSubtotal + cartSavings, currency)}
                    </span>
                  </div>
                  {cartSavings > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Catalog Discount</span>
                      <span>-{formatPrice(cartSavings, currency)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#344054]">
                    <span>Digital Delivery</span>
                    <span className="text-emerald-700 font-medium">Instant</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-bold text-[#101828]">
                    <span>Total Payable</span>
                    <span>{formatPrice(cartSubtotal, currency)}</span>
                  </div>
                </div>

                <Link
                  href="/checkout"
                  className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-5 py-3.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <p className="text-center text-xs text-slate-500">
                  Razorpay (UPI/Cards/Netbanking) &amp; Stripe supported
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
