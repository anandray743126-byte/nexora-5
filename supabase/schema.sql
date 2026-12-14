-- ==============================================================================
-- NEXORA — Supabase PostgreSQL Production Schema
-- Run this SQL inside your Supabase Project -> SQL Editor
-- ==============================================================================

create extension if not exists "pgcrypto";

-- 1. Users (Custom application auth table with scrypt-salted password hashes)
create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  password_hash text not null,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  company text,
  created_at timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (lower(email));

-- 2. Password Reset Tokens
create table if not exists public.password_reset_tokens (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique,
  user_id uuid not null references public.users(id) on delete cascade,
  email text not null,
  expires_at timestamptz not null,
  used boolean not null default false,
  created_at timestamptz not null default now()
);

-- 3. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null,
  icon text not null default 'Layers',
  created_at timestamptz not null default now()
);

-- 4. Software Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null,
  short_description text not null,
  description text not null,
  category_slug text not null references public.categories(slug) on update cascade,
  category_name text not null,
  developer text not null,
  version text not null default '1.0.0',
  original_price_inr integer not null check (original_price_inr >= 0),
  discounted_price_inr integer not null check (discounted_price_inr >= 0),
  original_price_usd integer not null check (original_price_usd >= 0),
  discounted_price_usd integer not null check (discounted_price_usd >= 0),
  rating numeric(3, 2) not null default 4.80,
  review_count integer not null default 0,
  sales_count integer not null default 0,
  is_featured boolean not null default false,
  is_best_selling boolean not null default false,
  is_demo boolean not null default true,
  availability text not null default 'instant_delivery'
    check (availability in ('instant_delivery', 'in_stock', 'limited_seats', 'out_of_stock')),
  image_url text not null,
  gallery_urls jsonb not null default '[]'::jsonb,
  features jsonb not null default '[]'::jsonb,
  system_requirements jsonb not null default '{}'::jsonb,
  license_info jsonb not null default '{}'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  download_url text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products (category_slug);
create index if not exists idx_products_featured on public.products (is_featured);

-- 5. Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  author_name text not null,
  author_role text not null default 'Verified Customer',
  rating integer not null check (rating >= 1 and rating <= 5),
  title text not null,
  comment text not null,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_reviews_product on public.reviews (product_id);

-- 6. Wishlist
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

-- 7. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references public.users(id) on delete cascade,
  customer_name text not null,
  customer_email text not null,
  status text not null default 'paid'
    check (status in ('pending', 'paid', 'fulfilled', 'refunded', 'cancelled')),
  payment_provider text not null check (payment_provider in ('razorpay', 'stripe', 'demo')),
  payment_id text not null,
  gateway_order_id text not null,
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  subtotal integer not null,
  discount_amount integer not null default 0,
  total_amount integer not null,
  is_demo boolean not null default false,
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders (user_id);
create index if not exists idx_orders_payment_id on public.orders (payment_id);

-- 8. Software Licenses
create table if not exists public.licenses (
  id uuid primary key default gen_random_uuid(),
  license_key text not null unique,
  product_id uuid not null references public.products(id) on delete cascade,
  product_name text not null,
  product_slug text not null,
  order_id uuid references public.orders(id) on delete set null,
  user_id uuid references public.users(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'revoked', 'available')),
  activations_used integer not null default 0,
  max_activations integer not null default 1,
  license_type text not null default 'Annual Subscription',
  download_url text not null default '',
  is_demo boolean not null default false,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_licenses_user on public.licenses (user_id);
create index if not exists idx_licenses_order on public.licenses (order_id);

-- 9. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  created_at timestamptz not null default now()
);

-- 10. Contact Messages
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  company text,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- ==============================================================================
-- Row Level Security (RLS)
-- Server routes use SUPABASE_SERVICE_ROLE_KEY which bypasses RLS safely on backend.
-- Enabling RLS blocks accidental unauthenticated anon key access to user/order PII.
-- ==============================================================================
alter table public.users enable row level security;
alter table public.password_reset_tokens enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.reviews enable row level security;
alter table public.wishlists enable row level security;
alter table public.orders enable row level security;
alter table public.licenses enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages enable row level security;

-- Public read access for catalog tables via anon key if needed
create policy "Public read categories" on public.categories for select using (true);
create policy "Public read products" on public.products for select using (true);
create policy "Public read reviews" on public.reviews for select using (true);

-- ==============================================================================
-- Storage Bucket (for Admin Product Image Uploads)
-- Run this or create bucket 'product-images' with Public Read in Supabase Storage:
-- ==============================================================================
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;
