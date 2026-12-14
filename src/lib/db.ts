import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
} from "@/data/catalog";
import { getSupabaseAdmin } from "@/lib/supabase";
import { hashPassword } from "@/lib/auth";
import type {
  Category,
  ContactMessage,
  License,
  NewsletterSubscriber,
  Order,
  PasswordResetToken,
  Product,
  Review,
  User,
  UserRecord,
} from "@/types";

interface LocalStoreData {
  users: UserRecord[];
  resetTokens: PasswordResetToken[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  wishlists: Array<{ userId: string; productId: string; createdAt: string }>;
  orders: Order[];
  licenses: License[];
  newsletter: NewsletterSubscriber[];
  contacts: ContactMessage[];
}

const LOCAL_DB_PATH = path.join(process.cwd(), ".nexora-local-db.json");
let memoryStore: LocalStoreData | null = null;

function createSeedLocalStore(): LocalStoreData {
  return {
    users: [
      {
        id: "user-demo-admin",
        name: "Nexora Admin",
        email: "admin@nexora.io",
        passwordHash: hashPassword("Admin@Nexora2026"),
        role: "admin",
        company: "NEXORA HQ",
        createdAt: "2026-01-01T00:00:00.000Z",
      },
      {
        id: "user-demo-customer",
        name: "Arjun Verma",
        email: "customer@nexora.io",
        passwordHash: hashPassword("Customer@Nexora2026"),
        role: "customer",
        company: "Verma Digital Studio",
        createdAt: "2026-01-05T00:00:00.000Z",
      },
    ],
    resetTokens: [],
    categories: structuredClone(INITIAL_CATEGORIES),
    products: structuredClone(INITIAL_PRODUCTS),
    reviews: structuredClone(INITIAL_REVIEWS),
    wishlists: [
      {
        userId: "user-demo-customer",
        productId: "prod-synthai-studio",
        createdAt: "2026-02-01T10:00:00.000Z",
      },
    ],
    orders: [],
    licenses: [],
    newsletter: [],
    contacts: [],
  };
}

function readLocalStore(): LocalStoreData {
  if (memoryStore) return memoryStore;
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
      const parsed = JSON.parse(raw) as LocalStoreData;
      memoryStore = parsed;
      return parsed;
    }
  } catch {
    // Read-only or malformed file; fall back to fresh seed
  }
  const seeded = createSeedLocalStore();
  writeLocalStore(seeded);
  return seeded;
}

function writeLocalStore(data: LocalStoreData) {
  memoryStore = data;
  try {
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Ignore on read-only serverless filesystems; memoryStore keeps state for invocation
  }
}

function sanitizeUser(record: UserRecord): User {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    role: record.role,
    company: record.company,
    createdAt: record.createdAt,
  };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapProductRow(row: any): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    shortDescription: row.short_description,
    description: row.description,
    categorySlug: row.category_slug,
    categoryName: row.category_name,
    developer: row.developer,
    version: row.version,
    originalPriceInr: Number(row.original_price_inr),
    discountedPriceInr: Number(row.discounted_price_inr),
    originalPriceUsd: Number(row.original_price_usd),
    discountedPriceUsd: Number(row.discounted_price_usd),
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    salesCount: Number(row.sales_count),
    isFeatured: Boolean(row.is_featured),
    isBestSelling: Boolean(row.is_best_selling),
    isDemo: Boolean(row.is_demo),
    availability: row.availability,
    imageUrl: row.image_url,
    galleryUrls: Array.isArray(row.gallery_urls) ? row.gallery_urls : [],
    features: Array.isArray(row.features) ? row.features : [],
    systemRequirements: row.system_requirements || {
      os: "Windows / macOS / Web",
      processor: "Modern 64-bit CPU",
      memory: "4 GB RAM",
      storage: "500 MB",
      internet: "Required for activation",
    },
    licenseInfo: row.license_info || {
      type: "Annual Commercial License",
      duration: "12 Months",
      devices: "1-5 Devices",
      delivery: "Instant Digital Delivery",
      updates: "Included",
    },
    faqs: Array.isArray(row.faqs) ? row.faqs : [],
    downloadUrl: row.download_url || "",
    createdAt: row.created_at,
  };
}

function mapProductToRow(product: Omit<Product, "id" | "createdAt"> & { id?: string }) {
  return {
    ...(product.id ? { id: product.id } : {}),
    slug: product.slug,
    name: product.name,
    tagline: product.tagline,
    short_description: product.shortDescription,
    description: product.description,
    category_slug: product.categorySlug,
    category_name: product.categoryName,
    developer: product.developer,
    version: product.version,
    original_price_inr: product.originalPriceInr,
    discounted_price_inr: product.discountedPriceInr,
    original_price_usd: product.originalPriceUsd,
    discounted_price_usd: product.discountedPriceUsd,
    rating: product.rating,
    review_count: product.reviewCount,
    sales_count: product.salesCount,
    is_featured: product.isFeatured,
    is_best_selling: product.isBestSelling,
    is_demo: product.isDemo,
    availability: product.availability,
    image_url: product.imageUrl,
    gallery_urls: product.galleryUrls,
    features: product.features,
    system_requirements: product.systemRequirements,
    license_info: product.licenseInfo,
    faqs: product.faqs,
    download_url: product.downloadUrl,
  };
}

function mapUserRow(row: any): UserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    company: row.company || undefined,
    createdAt: row.created_at,
  };
}

function mapOrderRow(row: any): Order {
  return {
    id: row.id,
    orderNumber: row.order_number,
    userId: row.user_id,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    status: row.status,
    paymentProvider: row.payment_provider,
    paymentId: row.payment_id,
    gatewayOrderId: row.gateway_order_id,
    currency: row.currency,
    subtotal: Number(row.subtotal),
    discountAmount: Number(row.discount_amount),
    totalAmount: Number(row.total_amount),
    isDemo: Boolean(row.is_demo),
    items: Array.isArray(row.items) ? row.items : [],
    createdAt: row.created_at,
  };
}

function mapLicenseRow(row: any): License {
  return {
    id: row.id,
    licenseKey: row.license_key,
    productId: row.product_id,
    productName: row.product_name,
    productSlug: row.product_slug,
    orderId: row.order_id || "",
    userId: row.user_id || "",
    status: row.status,
    activationsUsed: Number(row.activations_used),
    maxActivations: Number(row.max_activations),
    licenseType: row.license_type,
    downloadUrl: row.download_url || "",
    isDemo: Boolean(row.is_demo),
    expiresAt: row.expires_at,
    createdAt: row.created_at,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export const db = {
  // ---------------- CATEGORIES ----------------
  async listCategories(): Promise<Category[]> {
    const sb = getSupabaseAdmin();
    const products = await this.listProducts();
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.categorySlug, (counts.get(p.categorySlug) || 0) + 1);
    }

    if (sb) {
      const { data, error } = await sb
        .from("categories")
        .select("*")
        .order("name", { ascending: true });
      if (!error && data && data.length > 0) {
        return data.map((c) => ({
          id: c.id,
          slug: c.slug,
          name: c.name,
          description: c.description,
          icon: c.icon,
          productCount: counts.get(c.slug) || 0,
        }));
      }
      // Fall back to initial categories if Supabase tables aren't seeded yet
      return INITIAL_CATEGORIES.map((c) => ({
        ...c,
        productCount: counts.get(c.slug) || 0,
      }));
    }

    const store = readLocalStore();
    return store.categories.map((c) => ({
      ...c,
      productCount: counts.get(c.slug) || 0,
    }));
  },

  async createCategory(input: Omit<Category, "id" | "productCount">): Promise<Category> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("categories")
        .insert({
          slug: input.slug,
          name: input.name,
          description: input.description,
          icon: input.icon || "Layers",
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return {
        id: data.id,
        slug: data.slug,
        name: data.name,
        description: data.description,
        icon: data.icon,
        productCount: 0,
      };
    }

    const store = readLocalStore();
    if (store.categories.some((c) => c.slug === input.slug)) {
      throw new Error("Category slug already exists.");
    }
    const created: Category = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
      productCount: 0,
    };
    store.categories.push(created);
    writeLocalStore(store);
    return created;
  },

  async deleteCategory(id: string): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("categories").delete().eq("id", id);
      if (error) throw new Error(error.message);
      return;
    }
    const store = readLocalStore();
    store.categories = store.categories.filter((c) => c.id !== id);
    writeLocalStore(store);
  },

  // ---------------- PRODUCTS ----------------
  async listProducts(): Promise<Product[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("products")
        .select("*")
        .order("created_at", { ascending: false });
      if (!error && data && data.length > 0) {
        return data.map(mapProductRow);
      }
      return INITIAL_PRODUCTS;
    }

    const store = readLocalStore();
    return store.products;
  },

  async getProductBySlug(slug: string): Promise<Product | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("products")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();
      if (!error && data) return mapProductRow(data);
    }
    const store = readLocalStore();
    return store.products.find((p) => p.slug === slug) || null;
  },

  async getProductById(id: string): Promise<Product | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("products")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (!error && data) return mapProductRow(data);
    }
    const store = readLocalStore();
    return store.products.find((p) => p.id === id) || null;
  },

  async createProduct(input: Omit<Product, "id" | "createdAt">): Promise<Product> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("products")
        .insert(mapProductToRow(input))
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapProductRow(data);
    }

    const store = readLocalStore();
    if (store.products.some((p) => p.slug === input.slug)) {
      throw new Error("A software product with this slug already exists.");
    }
    const created: Product = {
      ...input,
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    store.products.unshift(created);
    writeLocalStore(store);
    return created;
  },

  async updateProduct(id: string, patch: Partial<Product>): Promise<Product> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const existing = await this.getProductById(id);
      if (!existing) throw new Error("Product not found");
      const merged = { ...existing, ...patch };
      const { data, error } = await sb
        .from("products")
        .update(mapProductToRow(merged))
        .eq("id", id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapProductRow(data);
    }

    const store = readLocalStore();
    const index = store.products.findIndex((p) => p.id === id);
    if (index === -1) throw new Error("Product not found");
    store.products[index] = { ...store.products[index], ...patch };
    writeLocalStore(store);
    return store.products[index];
  },

  async deleteProduct(id: string): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("products").delete().eq("id", id);
      if (error) throw new Error(error.message);
      return;
    }
    const store = readLocalStore();
    store.products = store.products.filter((p) => p.id !== id);
    writeLocalStore(store);
  },

  // ---------------- REVIEWS ----------------
  async listReviewsByProduct(productId: string): Promise<Review[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("reviews")
        .select("*")
        .eq("product_id", productId)
        .order("created_at", { ascending: false });
      if (!error && data) {
        return data.map((r) => ({
          id: r.id,
          productId: r.product_id,
          userId: r.user_id || undefined,
          authorName: r.author_name,
          authorRole: r.author_role,
          rating: Number(r.rating),
          title: r.title,
          comment: r.comment,
          isSample: Boolean(r.is_sample),
          createdAt: r.created_at,
        }));
      }
    }
    const store = readLocalStore();
    return store.reviews
      .filter((r) => r.productId === productId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createReview(input: Omit<Review, "id" | "createdAt">): Promise<Review> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("reviews")
        .insert({
          product_id: input.productId,
          user_id: input.userId || null,
          author_name: input.authorName,
          author_role: input.authorRole,
          rating: input.rating,
          title: input.title,
          comment: input.comment,
          is_sample: input.isSample,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return {
        id: data.id,
        productId: data.product_id,
        userId: data.user_id || undefined,
        authorName: data.author_name,
        authorRole: data.author_role,
        rating: Number(data.rating),
        title: data.title,
        comment: data.comment,
        isSample: Boolean(data.is_sample),
        createdAt: data.created_at,
      };
    }

    const store = readLocalStore();
    const created: Review = {
      ...input,
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(created);
    writeLocalStore(store);
    return created;
  },

  // ---------------- USERS & AUTH ----------------
  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("users")
        .select("*")
        .ilike("email", normalized)
        .maybeSingle();
      if (!error && data) return mapUserRow(data);
      return null;
    }

    const store = readLocalStore();
    return store.users.find((u) => u.email.toLowerCase() === normalized) || null;
  },

  async findUserById(id: string): Promise<User | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("users")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (!error && data) return sanitizeUser(mapUserRow(data));
      return null;
    }

    const store = readLocalStore();
    const found = store.users.find((u) => u.id === id);
    return found ? sanitizeUser(found) : null;
  },

  async createUser(input: {
    name: string;
    email: string;
    passwordHash: string;
    role: "customer" | "admin";
    company?: string;
  }): Promise<User> {
    const normalized = input.email.trim().toLowerCase();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("users")
        .insert({
          name: input.name.trim(),
          email: normalized,
          password_hash: input.passwordHash,
          role: input.role,
          company: input.company?.trim() || null,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return sanitizeUser(mapUserRow(data));
    }

    const store = readLocalStore();
    if (store.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error("An account with this email already exists.");
    }
    const created: UserRecord = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name.trim(),
      email: normalized,
      passwordHash: input.passwordHash,
      role: input.role,
      company: input.company?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    store.users.push(created);
    writeLocalStore(store);
    return sanitizeUser(created);
  },

  async updateUser(
    id: string,
    patch: Partial<Pick<UserRecord, "name" | "company" | "role" | "passwordHash">>
  ): Promise<User> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const updates: Record<string, unknown> = {};
      if (patch.name !== undefined) updates.name = patch.name;
      if (patch.company !== undefined) updates.company = patch.company;
      if (patch.role !== undefined) updates.role = patch.role;
      if (patch.passwordHash !== undefined) updates.password_hash = patch.passwordHash;
      const { data, error } = await sb
        .from("users")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return sanitizeUser(mapUserRow(data));
    }

    const store = readLocalStore();
    const idx = store.users.findIndex((u) => u.id === id);
    if (idx === -1) throw new Error("User not found");
    store.users[idx] = { ...store.users[idx], ...patch };
    writeLocalStore(store);
    return sanitizeUser(store.users[idx]);
  },

  async listUsers(): Promise<User[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("users")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map((row) => sanitizeUser(mapUserRow(row)));
    }
    const store = readLocalStore();
    return store.users.map(sanitizeUser);
  },

  // ---------------- PASSWORD RESET ----------------
  async saveResetToken(token: PasswordResetToken): Promise<void> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { error } = await sb.from("password_reset_tokens").insert({
        token_hash: token.tokenHash,
        user_id: token.userId,
        email: token.email,
        expires_at: token.expiresAt,
        used: false,
      });
      if (error) throw new Error(error.message);
      return;
    }

    const store = readLocalStore();
    store.resetTokens.push(token);
    writeLocalStore(store);
  },

  async consumeResetToken(tokenHash: string): Promise<PasswordResetToken | null> {
    const nowIso = new Date().toISOString();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("password_reset_tokens")
        .select("*")
        .eq("token_hash", tokenHash)
        .eq("used", false)
        .gt("expires_at", nowIso)
        .maybeSingle();
      if (error || !data) return null;
      await sb
        .from("password_reset_tokens")
        .update({ used: true })
        .eq("id", data.id);
      return {
        tokenHash: data.token_hash,
        userId: data.user_id,
        email: data.email,
        expiresAt: data.expires_at,
        used: true,
      };
    }

    const store = readLocalStore();
    const found = store.resetTokens.find(
      (t) => t.tokenHash === tokenHash && !t.used && t.expiresAt > nowIso
    );
    if (!found) return null;
    found.used = true;
    writeLocalStore(store);
    return found;
  },

  // ---------------- WISHLIST ----------------
  async getWishlistProductIds(userId: string): Promise<string[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("wishlists")
        .select("product_id")
        .eq("user_id", userId);
      if (error) return [];
      return (data || []).map((w) => w.product_id);
    }

    const store = readLocalStore();
    return store.wishlists
      .filter((w) => w.userId === userId)
      .map((w) => w.productId);
  },

  async toggleWishlist(userId: string, productId: string): Promise<string[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: existing } = await sb
        .from("wishlists")
        .select("id")
        .eq("user_id", userId)
        .eq("product_id", productId)
        .maybeSingle();

      if (existing) {
        await sb.from("wishlists").delete().eq("id", existing.id);
      } else {
        await sb
          .from("wishlists")
          .insert({ user_id: userId, product_id: productId });
      }
      return this.getWishlistProductIds(userId);
    }

    const store = readLocalStore();
    const existsIdx = store.wishlists.findIndex(
      (w) => w.userId === userId && w.productId === productId
    );
    if (existsIdx >= 0) {
      store.wishlists.splice(existsIdx, 1);
    } else {
      store.wishlists.push({
        userId,
        productId,
        createdAt: new Date().toISOString(),
      });
    }
    writeLocalStore(store);
    return this.getWishlistProductIds(userId);
  },

  // ---------------- ORDERS & LICENSES ----------------
  async findOrderByPaymentId(paymentId: string): Promise<Order | null> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data } = await sb
        .from("orders")
        .select("*")
        .eq("payment_id", paymentId)
        .maybeSingle();
      return data ? mapOrderRow(data) : null;
    }
    const store = readLocalStore();
    return store.orders.find((o) => o.paymentId === paymentId) || null;
  },

  async createOrderWithLicenses(
    orderInput: Omit<Order, "id" | "createdAt">,
    licensesInput: Array<Omit<License, "id" | "orderId" | "createdAt">>
  ): Promise<{ order: Order; licenses: License[] }> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: orderData, error: orderErr } = await sb
        .from("orders")
        .insert({
          order_number: orderInput.orderNumber,
          user_id: orderInput.userId,
          customer_name: orderInput.customerName,
          customer_email: orderInput.customerEmail,
          status: orderInput.status,
          payment_provider: orderInput.paymentProvider,
          payment_id: orderInput.paymentId,
          gateway_order_id: orderInput.gatewayOrderId,
          currency: orderInput.currency,
          subtotal: orderInput.subtotal,
          discount_amount: orderInput.discountAmount,
          total_amount: orderInput.totalAmount,
          is_demo: orderInput.isDemo,
          items: orderInput.items,
        })
        .select()
        .single();
      if (orderErr) throw new Error(orderErr.message);

      const createdLicenses: License[] = [];
      if (licensesInput.length > 0) {
        const { data: licData, error: licErr } = await sb
          .from("licenses")
          .insert(
            licensesInput.map((l) => ({
              license_key: l.licenseKey,
              product_id: l.productId,
              product_name: l.productName,
              product_slug: l.productSlug,
              order_id: orderData.id,
              user_id: l.userId,
              status: l.status,
              activations_used: l.activationsUsed,
              max_activations: l.maxActivations,
              license_type: l.licenseType,
              download_url: l.downloadUrl,
              is_demo: l.isDemo,
              expires_at: l.expiresAt || null,
            }))
          )
          .select();
        if (licErr) throw new Error(licErr.message);
        for (const row of licData || []) {
          createdLicenses.push(mapLicenseRow(row));
        }
      }

      return {
        order: mapOrderRow(orderData),
        licenses: createdLicenses,
      };
    }

    const store = readLocalStore();
    const orderId = `ord-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();
    const order: Order = {
      ...orderInput,
      id: orderId,
      createdAt: now,
    };
    store.orders.unshift(order);

    const createdLicenses: License[] = licensesInput.map((l) => ({
      ...l,
      id: `lic-${crypto.randomUUID().slice(0, 8)}`,
      orderId,
      createdAt: now,
    }));
    store.licenses.unshift(...createdLicenses);
    writeLocalStore(store);

    return { order, licenses: createdLicenses };
  },

  async listOrdersByUser(userId: string): Promise<Order[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("orders")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map(mapOrderRow);
    }
    const store = readLocalStore();
    return store.orders.filter((o) => o.userId === userId);
  },

  async listAllOrders(): Promise<Order[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map(mapOrderRow);
    }
    const store = readLocalStore();
    return store.orders;
  },

  async updateOrderStatus(orderId: string, status: Order["status"]): Promise<Order> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("orders")
        .update({ status })
        .eq("id", orderId)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapOrderRow(data);
    }
    const store = readLocalStore();
    const idx = store.orders.findIndex((o) => o.id === orderId);
    if (idx === -1) throw new Error("Order not found");
    store.orders[idx].status = status;
    writeLocalStore(store);
    return store.orders[idx];
  },

  async listLicensesByUser(userId: string): Promise<License[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("licenses")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map(mapLicenseRow);
    }
    const store = readLocalStore();
    return store.licenses.filter((l) => l.userId === userId);
  },

  async listAllLicenses(): Promise<License[]> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("licenses")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      return (data || []).map(mapLicenseRow);
    }
    const store = readLocalStore();
    return store.licenses;
  },

  async createManualLicense(
    input: Omit<License, "id" | "createdAt">
  ): Promise<License> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("licenses")
        .insert({
          license_key: input.licenseKey,
          product_id: input.productId,
          product_name: input.productName,
          product_slug: input.productSlug,
          order_id: input.orderId || null,
          user_id: input.userId || null,
          status: input.status,
          activations_used: input.activationsUsed,
          max_activations: input.maxActivations,
          license_type: input.licenseType,
          download_url: input.downloadUrl,
          is_demo: input.isDemo,
          expires_at: input.expiresAt || null,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapLicenseRow(data);
    }

    const store = readLocalStore();
    const created: License = {
      ...input,
      id: `lic-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    store.licenses.unshift(created);
    writeLocalStore(store);
    return created;
  },

  async updateLicenseStatus(
    id: string,
    status: License["status"]
  ): Promise<License> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("licenses")
        .update({ status })
        .eq("id", id)
        .select()
        .single();
      if (error) throw new Error(error.message);
      return mapLicenseRow(data);
    }
    const store = readLocalStore();
    const idx = store.licenses.findIndex((l) => l.id === id);
    if (idx === -1) throw new Error("License not found");
    store.licenses[idx].status = status;
    writeLocalStore(store);
    return store.licenses[idx];
  },

  // ---------------- NEWSLETTER & CONTACT ----------------
  async addNewsletterSubscriber(email: string): Promise<{ alreadySubscribed: boolean }> {
    const normalized = email.trim().toLowerCase();
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data: existing } = await sb
        .from("newsletter_subscribers")
        .select("id")
        .eq("email", normalized)
        .maybeSingle();
      if (existing) return { alreadySubscribed: true };
      const { error } = await sb
        .from("newsletter_subscribers")
        .insert({ email: normalized });
      if (error) throw new Error(error.message);
      return { alreadySubscribed: false };
    }

    const store = readLocalStore();
    if (store.newsletter.some((n) => n.email === normalized)) {
      return { alreadySubscribed: true };
    }
    store.newsletter.push({
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email: normalized,
      createdAt: new Date().toISOString(),
    });
    writeLocalStore(store);
    return { alreadySubscribed: false };
  },

  async saveContactMessage(
    input: Omit<ContactMessage, "id" | "createdAt">
  ): Promise<ContactMessage> {
    const sb = getSupabaseAdmin();
    if (sb) {
      const { data, error } = await sb
        .from("contact_messages")
        .insert({
          name: input.name,
          email: input.email,
          company: input.company || null,
          subject: input.subject,
          message: input.message,
        })
        .select()
        .single();
      if (error) throw new Error(error.message);
      return {
        id: data.id,
        name: data.name,
        email: data.email,
        company: data.company || undefined,
        subject: data.subject,
        message: data.message,
        createdAt: data.created_at,
      };
    }

    const store = readLocalStore();
    const created: ContactMessage = {
      ...input,
      id: `msg-${crypto.randomUUID().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    store.contacts.unshift(created);
    writeLocalStore(store);
    return created;
  },
};
