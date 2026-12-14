"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { formatPrice } from "@/lib/format";

export function CartDrawer() {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    cartSavings,
    currency,
  } = useStore();

  if (!cartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div
        className="fixed inset-0 bg-[#101828]/40 backdrop-blur-[1px] transition-opacity"
        onClick={() => setCartOpen(false)}
      />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl border-l border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#2563EB]" />
            <h2 className="text-base font-semibold text-[#101828]">
              Your Software Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#101828]"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="mb-4 rounded-full bg-[#F8FAFC] p-4 border border-slate-200">
                <ShoppingBag className="h-7 w-7 text-slate-400" />
              </div>
              <p className="text-base font-semibold text-[#101828]">
                Your cart is empty
              </p>
              <p className="mt-1.5 text-sm text-slate-500 max-w-xs">
                Explore verified software licenses and SaaS tools to add them to
                your order.
              </p>
              <Link
                href="/software"
                onClick={() => setCartOpen(false)}
                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
              >
                Browse Software
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => {
                const unitPrice =
                  currency === "USD"
                    ? item.discountedPriceUsd
                    : item.discountedPriceInr;
                return (
                  <li
                    key={item.productId}
                    className="flex gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-16 w-24 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                    />
                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/software/${item.slug}`}
                            onClick={() => setCartOpen(false)}
                            className="text-sm font-semibold text-[#101828] hover:text-[#2563EB] truncate"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.productId)}
                            className="text-slate-400 hover:text-rose-600 p-0.5"
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-500 truncate">
                          {item.licenseType}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity - 1)
                            }
                            className="p-1.5 text-slate-600 hover:text-[#101828]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold text-[#101828]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.productId, item.quantity + 1)
                            }
                            className="p-1.5 text-slate-600 hover:text-[#101828]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#101828]">
                          {formatPrice(unitPrice * item.quantity, currency)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-slate-200 bg-[#F8FAFC] px-6 py-5 space-y-4">
            <div className="space-y-1.5 text-sm">
              {cartSavings > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Bundle Savings</span>
                  <span>-{formatPrice(cartSavings, currency)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-[#101828]">
                <span>Total</span>
                <span>{formatPrice(cartSubtotal, currency)}</span>
              </div>
              <p className="text-xs text-slate-500">
                Instant digital license delivery upon verified payment.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#101828] hover:bg-slate-50 transition-colors"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setCartOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
