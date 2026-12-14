"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem, CurrencyCode, Product, User } from "@/types";
import type { SystemCapabilities } from "@/lib/env";

interface ToastMessage {
  id: string;
  text: string;
  tone: "success" | "error" | "info";
}

interface StoreContextValue {
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  cartSavings: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  wishlistIds: string[];
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  user: User | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  capabilities: SystemCapabilities | null;
  notify: (text: string, tone?: ToastMessage["tone"]) => void;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "nexora_cart_v1";
const WISHLIST_STORAGE_KEY = "nexora_wishlist_v1";
const CURRENCY_STORAGE_KEY = "nexora_currency_v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [currency, setCurrencyState] = useState<CurrencyCode>("INR");
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [capabilities, setCapabilities] = useState<SystemCapabilities | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const notify = useCallback(
    (text: string, tone: ToastMessage["tone"] = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  // Hydrate localStorage
  useEffect(() => {
    try {
      const rawCart = localStorage.getItem(CART_STORAGE_KEY);
      if (rawCart) setCart(JSON.parse(rawCart));
      const rawWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (rawWishlist) setWishlistIds(JSON.parse(rawWishlist));
      const rawCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (rawCurrency === "USD" || rawCurrency === "INR") {
        setCurrencyState(rawCurrency);
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, hydrated]);

  const setCurrency = useCallback((c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, c);
    } catch {
      // Ignore
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
        if (data.capabilities) {
          setCapabilities(data.capabilities);
        }
        if (data.user && Array.isArray(data.wishlistIds)) {
          setWishlistIds(data.wishlistIds);
        }
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    notify("Signed out successfully.", "info");
  }, [notify]);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (product.availability === "out_of_stock") {
        notify("This software is currently out of stock.", "error");
        return;
      }
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === product.id);
        if (existing) {
          return prev.map((item) =>
            item.productId === product.id
              ? { ...item, quantity: Math.min(25, item.quantity + quantity) }
              : item
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            imageUrl: product.imageUrl,
            categoryName: product.categoryName,
            licenseType: product.licenseInfo?.type || "Commercial License",
            originalPriceInr: product.originalPriceInr,
            discountedPriceInr: product.discountedPriceInr,
            originalPriceUsd: product.originalPriceUsd,
            discountedPriceUsd: product.discountedPriceUsd,
            quantity: Math.max(1, quantity),
            availability: product.availability,
          },
        ];
      });
      notify(`Added ${product.name} to cart.`, "success");
    },
    [notify]
  );

  const removeFromCart = useCallback((productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.min(25, quantity) }
          : item
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    async (productId: string) => {
      if (user) {
        try {
          const res = await fetch("/api/wishlist", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ productId }),
          });
          if (res.ok) {
            const data = await res.json();
            setWishlistIds(data.wishlistIds);
            const added = data.wishlistIds.includes(productId);
            notify(
              added ? "Saved to your wishlist." : "Removed from wishlist.",
              "info"
            );
            return;
          }
        } catch {
          notify("Unable to update wishlist right now.", "error");
          return;
        }
      }

      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        try {
          localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        notify(
          exists ? "Removed from wishlist." : "Saved to wishlist.",
          "info"
        );
        return next;
      });
    },
    [user, notify]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistIds.includes(productId),
    [wishlistIds]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const unit =
          currency === "USD" ? item.discountedPriceUsd : item.discountedPriceInr;
        return sum + unit * item.quantity;
      }, 0),
    [cart, currency]
  );

  const cartSavings = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const orig =
          currency === "USD" ? item.originalPriceUsd : item.originalPriceInr;
        const disc =
          currency === "USD" ? item.discountedPriceUsd : item.discountedPriceInr;
        return sum + Math.max(0, orig - disc) * item.quantity;
      }, 0),
    [cart, currency]
  );

  return (
    <StoreContext.Provider
      value={{
        cart,
        cartCount,
        cartSubtotal,
        cartSavings,
        cartOpen,
        setCartOpen,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        currency,
        setCurrency,
        wishlistIds,
        toggleWishlist,
        isWishlisted,
        user,
        authLoading,
        refreshUser,
        logout,
        capabilities,
        notify,
      }}
    >
      {children}
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg border px-4 py-3 text-sm font-medium shadow-lg animate-fade-up ${
              t.tone === "error"
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : t.tone === "success"
                ? "bg-[#101828] border-[#101828] text-white"
                : "bg-white border-slate-200 text-[#101828]"
            }`}
          >
            {t.text}
          </div>
        ))}
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
