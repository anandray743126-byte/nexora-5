import crypto from "node:crypto";
import { db } from "@/lib/db";
import { generateLicenseKey } from "@/lib/auth";
import type { CurrencyCode, License, Order, OrderItem, PaymentProvider } from "@/types";

export interface CheckoutItemRequest {
  productId: string;
  quantity: number;
}

export interface PricedCartSummary {
  items: OrderItem[];
  productsById: Map<string, Awaited<ReturnType<typeof db.getProductById>>>;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  currency: CurrencyCode;
}

export async function priceCartOnServer(
  requestedItems: CheckoutItemRequest[],
  currency: CurrencyCode
): Promise<PricedCartSummary> {
  if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const orderItems: OrderItem[] = [];
  const productsById = new Map<string, Awaited<ReturnType<typeof db.getProductById>>>();
  let subtotal = 0;
  let totalAmount = 0;

  for (const reqItem of requestedItems) {
    const qty = Math.max(1, Math.min(25, Math.floor(Number(reqItem.quantity) || 1)));
    const product = await db.getProductById(reqItem.productId);
    if (!product) {
      throw new Error("One or more selected software products no longer exist.");
    }
    if (product.availability === "out_of_stock") {
      throw new Error(`${product.name} is currently out of stock.`);
    }

    productsById.set(product.id, product);

    const origUnit =
      currency === "USD" ? product.originalPriceUsd : product.originalPriceInr;
    const discUnit =
      currency === "USD"
        ? product.discountedPriceUsd
        : product.discountedPriceInr;

    subtotal += origUnit * qty;
    totalAmount += discUnit * qty;

    orderItems.push({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      quantity: qty,
      unitPriceInr: product.discountedPriceInr,
      unitPriceUsd: product.discountedPriceUsd,
      licenseType: product.licenseInfo?.type || "Commercial License",
    });
  }

  return {
    items: orderItems,
    productsById,
    subtotal,
    discountAmount: Math.max(0, subtotal - totalAmount),
    totalAmount,
    currency,
  };
}

export async function fulfillVerifiedOrder(params: {
  userId: string;
  customerName: string;
  customerEmail: string;
  requestedItems: CheckoutItemRequest[];
  currency: CurrencyCode;
  paymentProvider: PaymentProvider;
  paymentId: string;
  gatewayOrderId: string;
  isDemo: boolean;
}): Promise<{ order: Order; licenses: License[] }> {
  const existing = await db.findOrderByPaymentId(params.paymentId);
  if (existing) {
    const allLicenses = await db.listLicensesByUser(params.userId);
    return {
      order: existing,
      licenses: allLicenses.filter((l) => l.orderId === existing.id),
    };
  }

  const priced = await priceCartOnServer(params.requestedItems, params.currency);

  const orderNumber = params.isDemo
    ? `DEMO-NXR-${crypto.randomBytes(3).toString("hex").toUpperCase()}`
    : `NXR-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const licensesToCreate: Array<Omit<License, "id" | "orderId" | "createdAt">> = [];

  for (const item of priced.items) {
    const product = priced.productsById.get(item.productId);
    if (!product) continue;

    for (let i = 0; i < item.quantity; i++) {
      const expiresAt = product.licenseInfo?.duration
        ?.toLowerCase()
        .includes("lifetime")
        ? null
        : new Date(Date.now() + 1000 * 60 * 60 * 24 * 365).toISOString();

      licensesToCreate.push({
        licenseKey: generateLicenseKey(product.slug, params.isDemo),
        productId: product.id,
        productName: product.name,
        productSlug: product.slug,
        userId: params.userId,
        status: "active",
        activationsUsed: 0,
        maxActivations: 1,
        licenseType: item.licenseType,
        downloadUrl: product.downloadUrl,
        isDemo: params.isDemo,
        expiresAt,
      });
    }
  }

  return db.createOrderWithLicenses(
    {
      orderNumber,
      userId: params.userId,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      status: params.isDemo ? "paid" : "fulfilled",
      paymentProvider: params.paymentProvider,
      paymentId: params.paymentId,
      gatewayOrderId: params.gatewayOrderId,
      currency: priced.currency,
      subtotal: priced.subtotal,
      discountAmount: priced.discountAmount,
      totalAmount: priced.totalAmount,
      isDemo: params.isDemo,
      items: priced.items,
    },
    licensesToCreate
  );
}
