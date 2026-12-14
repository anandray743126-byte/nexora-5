"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  ShoppingCart,
  User as UserIcon,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/context/StoreContext";
import { CartDrawer } from "@/components/CartDrawer";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/software", label: "All Software" },
  { href: "/categories", label: "Categories" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const {
    cartCount,
    setCartOpen,
    wishlistIds,
    currency,
    setCurrency,
    user,
    logout,
    capabilities,
  } = useStore();

  return (
    <>
      {capabilities &&
        (!capabilities.supabaseConfigured || !capabilities.razorpayConfigured) && (
          <div className="bg-[#101828] text-slate-200 text-xs py-1.5 px-4 text-center border-b border-slate-800">
            <span className="inline-flex items-center gap-2 flex-wrap justify-center">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span>
                <strong>Sandbox / Preview Mode:</strong>{" "}
                {!capabilities.supabaseConfigured
                  ? "Using local demo data store. "
                  : ""}
                {!capabilities.razorpayConfigured
                  ? "Live Razorpay/Stripe keys not yet configured (Demo checkout available)."
                  : ""}
              </span>
              <Link
                href="/pricing#setup-status"
                className="underline text-blue-300 hover:text-white"
              >
                Setup guide
              </Link>
            </span>
          </div>
        )}

      <header className="sticky top-0 z-40 w-full border-b border-slate-200/90 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8">
            <BrandLogo />
            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-[#F8FAFC] text-[#2563EB]"
                        : "text-[#344054] hover:bg-[#F8FAFC] hover:text-[#101828]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Currency Switcher */}
            <div
              className="hidden sm:inline-flex items-center rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 text-xs font-medium"
              role="group"
              aria-label="Select currency"
            >
              <button
                type="button"
                onClick={() => setCurrency("INR")}
                className={`rounded-md px-2 py-1 transition-colors ${
                  currency === "INR"
                    ? "bg-white text-[#101828] shadow-xs"
                    : "text-slate-500 hover:text-[#101828]"
                }`}
              >
                INR ₹
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`rounded-md px-2 py-1 transition-colors ${
                  currency === "USD"
                    ? "bg-white text-[#101828] shadow-xs"
                    : "text-slate-500 hover:text-[#101828]"
                }`}
              >
                USD $
              </button>
            </div>

            {/* Wishlist */}
            <Link
              href="/wishlist"
              className="relative rounded-lg p-2 text-[#344054] hover:bg-[#F8FAFC] hover:text-[#101828] transition-colors"
              aria-label="Wishlist"
              title="Wishlist"
            >
              <Heart className="h-5 w-5" />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#101828] px-1 text-[10px] font-bold text-white">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative rounded-lg p-2 text-[#344054] hover:bg-[#F8FAFC] hover:text-[#101828] transition-colors"
              aria-label="Open shopping cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#2563EB] px-1 text-[10px] font-bold text-white">
                  {cartCount}
                </span>
              )}
            </button>

            {/* Auth Actions */}
            <div className="hidden md:flex items-center gap-2 pl-1">
              {user ? (
                <>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#2563EB] hover:bg-blue-100 transition-colors"
                    >
                      <Shield className="h-3.5 w-3.5" />
                      Admin
                    </Link>
                  )}
                  <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-[#101828] hover:bg-[#F8FAFC] transition-colors"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#2563EB]" />
                    <span className="max-w-[110px] truncate">{user.name}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#101828]"
                    title="Sign out"
                    aria-label="Sign out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="rounded-lg px-3 py-2 text-sm font-medium text-[#344054] hover:bg-[#F8FAFC] hover:text-[#101828] transition-colors"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-lg bg-[#101828] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors shadow-xs"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>

            {/* Mobile menu toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden rounded-lg p-2 text-[#344054] hover:bg-[#F8FAFC]"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <nav className="flex flex-col space-y-1" aria-label="Mobile">
              {NAV_LINKS.map((link) => {
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                      active
                        ? "bg-[#F8FAFC] text-[#2563EB]"
                        : "text-[#344054] hover:bg-[#F8FAFC]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center justify-between border-t border-slate-100 pt-3">
              <span className="text-xs font-medium text-slate-500">Currency</span>
              <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setCurrency("INR")}
                  className={`rounded-md px-2.5 py-1 ${
                    currency === "INR"
                      ? "bg-white text-[#101828] shadow-xs"
                      : "text-slate-500"
                  }`}
                >
                  INR ₹
                </button>
                <button
                  type="button"
                  onClick={() => setCurrency("USD")}
                  className={`rounded-md px-2.5 py-1 ${
                    currency === "USD"
                      ? "bg-white text-[#101828] shadow-xs"
                      : "text-slate-500"
                  }`}
                >
                  USD $
                </button>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
              {user ? (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#101828]"
                  >
                    <UserIcon className="h-4 w-4 text-[#2563EB]" />
                    Customer Dashboard
                  </Link>
                  {user.role === "admin" && (
                    <Link
                      href="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-[#2563EB]"
                    >
                      <Shield className="h-4 w-4" />
                      Admin Dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setMobileOpen(false);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-100 px-4 py-2.5 text-sm font-medium text-[#344054]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-[#101828]"
                  >
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex items-center justify-center rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <CartDrawer />
    </>
  );
}
