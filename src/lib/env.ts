export interface SystemCapabilities {
  supabaseConfigured: boolean;
  razorpayConfigured: boolean;
  stripeConfigured: boolean;
  demoCheckoutEnabled: boolean;
  authSecretConfigured: boolean;
  isProduction: boolean;
  missingRecommendations: string[];
}

const warnedKeys = new Set<string>();

function warnOnce(key: string, message: string) {
  if (!warnedKeys.has(key)) {
    warnedKeys.add(key);
    console.warn(`[NEXORA Config] ${message}`);
  }
}

export function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET?.trim();
  if (secret && secret.length >= 32) {
    return secret;
  }

  if (process.env.NODE_ENV === "production" && process.env.VERCEL === "1") {
    warnOnce(
      "AUTH_SECRET_PROD",
      "AUTH_SECRET is missing or shorter than 32 chars in production. Configure AUTH_SECRET in Vercel Environment Variables."
    );
  } else {
    warnOnce(
      "AUTH_SECRET_DEV",
      "AUTH_SECRET not configured; using ephemeral development fallback. Set AUTH_SECRET in .env.local before deploying."
    );
  }

  // Deterministic only inside the running process when env var is absent in local dev
  return secret || "nexora-dev-only-fallback-secret-change-in-production-32chars";
}

export function getSystemCapabilities(): SystemCapabilities {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const supabaseAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const supabaseService = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  const razorpayKeyId = process.env.RAZORPAY_KEY_ID?.trim();
  const razorpaySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  const stripeSecret = process.env.STRIPE_SECRET_KEY?.trim();
  const stripePub = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.trim();

  const supabaseConfigured = Boolean(supabaseUrl && supabaseAnon && supabaseService);
  const razorpayConfigured = Boolean(razorpayKeyId && razorpaySecret);
  const stripeConfigured = Boolean(stripeSecret && stripePub);
  const authSecretConfigured = Boolean(
    process.env.AUTH_SECRET && process.env.AUTH_SECRET.trim().length >= 32
  );

  // Demo checkout is explicitly opt-in via env, or active in non-Vercel local dev when gateways aren't set
  const demoFlag = process.env.NEXT_PUBLIC_ENABLE_DEMO_CHECKOUT;
  const demoCheckoutEnabled =
    demoFlag === "true" ||
    (demoFlag !== "false" && !razorpayConfigured && !stripeConfigured);

  const missingRecommendations: string[] = [];
  if (!supabaseConfigured) {
    missingRecommendations.push(
      "Supabase (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY) — running with local demo data store"
    );
  }
  if (!razorpayConfigured) {
    missingRecommendations.push(
      "Razorpay (RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, NEXT_PUBLIC_RAZORPAY_KEY_ID) — live Indian payments disabled"
    );
  }
  if (!stripeConfigured) {
    missingRecommendations.push(
      "Stripe (STRIPE_SECRET_KEY, NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY) — international card payments disabled"
    );
  }
  if (!authSecretConfigured) {
    missingRecommendations.push(
      "AUTH_SECRET (32+ char random string) — required for production session security"
    );
  }

  if (!supabaseConfigured) {
    warnOnce(
      "SUPABASE_MISSING",
      "Supabase env vars not set. Using clearly marked Local Demo Store."
    );
  }
  if (!razorpayConfigured) {
    warnOnce(
      "RAZORPAY_MISSING",
      "Razorpay credentials not set. Live Indian payments are disabled."
    );
  }

  return {
    supabaseConfigured,
    razorpayConfigured,
    stripeConfigured,
    demoCheckoutEnabled,
    authSecretConfigured,
    isProduction: process.env.NODE_ENV === "production",
    missingRecommendations,
  };
}

export function getAdminEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS || "admin@nexora.io";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}
