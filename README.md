# NEXORA — Premium Software & Digital License Marketplace

NEXORA is a full-stack SaaS and digital software marketplace built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Supabase (PostgreSQL + Storage)**, **Razorpay**, and **Stripe**.

> **Brand Customization:** All brand identity values (`NEXORA`, company legal name, support email, social URLs) are centralized in `src/config/brand.ts` and can also be overridden via `NEXT_PUBLIC_BRAND_NAME`.

---

## Key Features

- **Storefront & Catalog**: Homepage with Hero dashboard preview, Featured Software, 8 Software Categories, Why Choose Us, Best Selling Products, How It Works, Sample Testimonials, FAQ Accordion, and Newsletter signup.
- **Full Software Store**: Search, category filtering, availability filtering, price/popularity/rating sorting, Wishlist, Cart drawer & Cart page, and dedicated Product Detail pages (`/software/[slug]`) with features, system requirements, license info, product FAQs, and customer reviews.
- **Authentication & Security**: Sign Up, Login, Logout, Forgot Password, and Reset Password using Node `crypto.scryptSync` per-user salted password hashing and HMAC-SHA256 HTTP-only signed session cookies (`src/lib/auth.ts`).
- **Customer Dashboard (`/dashboard`)**: Profile editing, Order History, Purchased Software Licenses with one-click copy & download links, and synced Wishlist.
- **Server-Verified Payments (`/checkout`)**:
  - **Razorpay (India - INR)**: Server creates Razorpay order from database-verified prices, client opens Razorpay Checkout, and server verifies HMAC-SHA256 signature + Razorpay payment status before fulfilling orders and issuing license keys.
  - **Stripe (International - USD)**: Server creates Stripe Checkout Session and verifies `payment_status === "paid"` on return.
  - **Demo Sandbox Mode**: Clearly labeled evaluation mode when live gateway keys are not configured yet (`DEMO-` order numbers and keys).
- **Protected Admin Dashboard (`/admin`)**: Role-protected sales analytics, add/edit/delete software products, image upload (Supabase Storage in production, local `public/uploads` in local dev), category management, order status updates, customer management, and license key issuance/revocation.

---

## Local Installation

```bash
cd nexora
npm install
```

Copy the environment template:

```bash
cp .env.example .env.local
```

> **Note:** On local machines without Supabase or Razorpay credentials yet, NEXORA starts in a clearly flagged **Local Demo Mode** using `.nexora-local-db.json` with pre-seeded demo credentials shown on `/login`:
> - **Customer:** `customer@nexora.io` / `Customer@Nexora2026`
> - **Admin:** `admin@nexora.io` / `Admin@Nexora2026`

---

## Development Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server on `http://localhost:3000` |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run build` | Build production bundle for deployment |
| `npm run start` | Run the compiled production server locally |
| `npm run lint` | Run Next.js ESLint checks |

---

## Environment Variables Setup

See `.env.example` for all supported variables:

- `NEXT_PUBLIC_APP_URL`: Public canonical URL (e.g. `https://nexora.vercel.app`)
- `AUTH_SECRET`: 64-char random hex secret for signing HTTP-only session cookies (`openssl rand -hex 32`)
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`: Supabase project credentials
- `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`: Razorpay API credentials
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`: Optional Stripe international payment keys
- `NEXT_PUBLIC_ENABLE_DEMO_CHECKOUT`: Set to `"false"` in production once live Razorpay/Stripe keys are configured
- `ADMIN_EMAILS`: Comma-separated email addresses automatically granted `"admin"` role on signup

---

## Supabase Setup (Database & Image Storage)

1. Create a free or Pro project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase Dashboard and execute `supabase/schema.sql`.
3. Optionally execute `supabase/seed.sql` to populate the 8 categories and starter demo catalog.
4. Verify in **Storage** that the public bucket `product-images` was created (included at the bottom of `supabase/schema.sql`).
5. Copy **Project URL**, **anon public key**, and **service_role secret key** from **Project Settings -> API** into `.env.local` (or Vercel Environment Variables).
6. Add your admin email to `ADMIN_EMAILS`, then sign up through `/signup` to create your production admin account.

---

## Razorpay Setup (Preferred Indian Payment Gateway)

1. Create a merchant account at [razorpay.com](https://razorpay.com).
2. Go to **Account & Settings -> API Keys** and generate Test or Live API keys.
3. Add `RAZORPAY_KEY_ID`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`, and `RAZORPAY_KEY_SECRET` to your environment variables.
4. Never expose `RAZORPAY_KEY_SECRET` in client code (`NEXT_PUBLIC_*`). All order creation and HMAC-SHA256 payment verification happen exclusively inside `/api/payments/razorpay/*`.
5. Once live keys are verified, set `NEXT_PUBLIC_ENABLE_DEMO_CHECKOUT="false"`.

---

## GitHub Setup

```bash
cd nexora
git init
git add .
git commit -m "Initial commit: NEXORA software marketplace"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

---

## Vercel Deployment Instructions

1. Push the `nexora` repository to GitHub.
2. Log in to [vercel.com](https://vercel.com) and click **Add New -> Project**.
3. Import your GitHub repository (if `nexora` is inside a monorepo folder, set **Root Directory** to `nexora`).
4. In **Environment Variables**, add:
   - `AUTH_SECRET`
   - `NEXT_PUBLIC_APP_URL` (set to your Vercel production domain)
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_RAZORPAY_KEY_ID`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`
   - Optional Stripe keys & `ADMIN_EMAILS`
   - `NEXT_PUBLIC_ENABLE_DEMO_CHECKOUT="false"` (for live production)
5. Click **Deploy**. Vercel runs `npm run build` automatically and provisions edge headers and serverless API routes.
