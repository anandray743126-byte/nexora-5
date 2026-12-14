export type AvailabilityStatus =
  | "instant_delivery"
  | "in_stock"
  | "limited_seats"
  | "out_of_stock";

export type UserRole = "customer" | "admin";

export type OrderStatus =
  | "pending"
  | "paid"
  | "fulfilled"
  | "refunded"
  | "cancelled";

export type PaymentProvider = "razorpay" | "stripe" | "demo";

export type LicenseStatus = "active" | "revoked" | "available";

export type CurrencyCode = "INR" | "USD";

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  productCount?: number;
}

export interface ProductFAQ {
  question: string;
  answer: string;
}

export interface SystemRequirements {
  os: string;
  processor: string;
  memory: string;
  storage: string;
  internet: string;
}

export interface LicenseInfo {
  type: string;
  duration: string;
  devices: string;
  delivery: string;
  updates: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  shortDescription: string;
  description: string;
  categorySlug: string;
  categoryName: string;
  developer: string;
  version: string;
  originalPriceInr: number;
  discountedPriceInr: number;
  originalPriceUsd: number;
  discountedPriceUsd: number;
  rating: number;
  reviewCount: number;
  salesCount: number;
  isFeatured: boolean;
  isBestSelling: boolean;
  isDemo: boolean;
  availability: AvailabilityStatus;
  imageUrl: string;
  galleryUrls: string[];
  features: string[];
  systemRequirements: SystemRequirements;
  licenseInfo: LicenseInfo;
  faqs: ProductFAQ[];
  downloadUrl: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId?: string;
  authorName: string;
  authorRole: string;
  rating: number;
  title: string;
  comment: string;
  isSample: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  company?: string;
  createdAt: string;
}

export interface UserRecord extends User {
  passwordHash: string;
}

export interface OrderItem {
  productId: string;
  productSlug: string;
  productName: string;
  quantity: number;
  unitPriceInr: number;
  unitPriceUsd: number;
  licenseType: string;
}

export interface License {
  id: string;
  licenseKey: string;
  productId: string;
  productName: string;
  productSlug: string;
  orderId: string;
  userId: string;
  status: LicenseStatus;
  activationsUsed: number;
  maxActivations: number;
  licenseType: string;
  downloadUrl: string;
  isDemo: boolean;
  expiresAt?: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  status: OrderStatus;
  paymentProvider: PaymentProvider;
  paymentId: string;
  gatewayOrderId: string;
  currency: CurrencyCode;
  subtotal: number;
  discountAmount: number;
  totalAmount: number;
  isDemo: boolean;
  items: OrderItem[];
  createdAt: string;
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  imageUrl: string;
  categoryName: string;
  licenseType: string;
  originalPriceInr: number;
  discountedPriceInr: number;
  originalPriceUsd: number;
  discountedPriceUsd: number;
  quantity: number;
  availability: AvailabilityStatus;
}

export interface PasswordResetToken {
  tokenHash: string;
  userId: string;
  email: string;
  expiresAt: string;
  used: boolean;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  company?: string;
  subject: string;
  message: string;
  createdAt: string;
}
