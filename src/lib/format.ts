import type { AvailabilityStatus, CurrencyCode } from "@/types";

export function formatPrice(amount: number, currency: CurrencyCode = "INR"): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount);
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getDiscountPercent(original: number, discounted: number): number {
  if (original <= 0 || discounted >= original) return 0;
  return Math.round(((original - discounted) / original) * 100);
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getAvailabilityMeta(status: AvailabilityStatus): {
  label: string;
  tone: "emerald" | "blue" | "amber" | "rose";
} {
  switch (status) {
    case "instant_delivery":
      return { label: "Instant Digital Delivery", tone: "emerald" };
    case "in_stock":
      return { label: "In Stock", tone: "blue" };
    case "limited_seats":
      return { label: "Limited Seats", tone: "amber" };
    case "out_of_stock":
      return { label: "Out of Stock", tone: "rose" };
  }
}
