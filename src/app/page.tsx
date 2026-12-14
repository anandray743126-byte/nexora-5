import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  CreditCard,
  Headphones,
  KeyRound,
  Lock,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Tag,
  Zap,
} from "lucide-react";
import { db } from "@/lib/db";
import { SAMPLE_TESTIMONIALS } from "@/data/catalog";
import { ProductCard } from "@/components/ProductCard";
import { CategoryIcon } from "@/components/CategoryIcon";
import {
  FaqAccordion,
  HeroDashboardPreview,
  NewsletterForm,
} from "@/components/HomeInteractive";

export const dynamic = "force-dynamic";

const WHY_CHOOSE_ITEMS = [
  {
    title: "Genuine Software Licenses",
    description:
      "Every license key is sourced directly from verified publishers and authorized SaaS partners.",
    icon: BadgeCheck,
  },
  {
    title: "Secure Payments",
    description:
      "Protected checkout powered by Razorpay and Stripe with server-side cryptographic verification.",
    icon: Lock,
  },
  {
    title: "Instant Digital Delivery",
    description:
      "Receive license keys, invoices, and official installers within seconds of confirmed payment.",
    icon: Zap,
  },
  {
    title: "Affordable Pricing",
    description:
      "Transparent startup, freelancer, and volume business pricing with no hidden renewal traps.",
    icon: Tag,
  },
  {
    title: "Customer Support",
    description:
      "Dedicated onboarding and activation assistance from real product licensing specialists.",
    icon: Headphones,
  },
  {
    title: "Regular Updates",
    description:
      "Stay current with official security patches, version upgrades, and compatibility releases.",
    icon: RefreshCw,
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Browse Software",
    description:
      "Compare verified SaaS tools, desktop utilities, and team suites by category, requirements, and pricing.",
    icon: Search,
  },
  {
    step: "02",
    title: "Purchase Your License",
    description:
      "Checkout in seconds using Razorpay (UPI, cards, netbanking) or international Stripe cards.",
    icon: CreditCard,
  },
  {
    step: "03",
    title: "Receive Your Software",
    description:
      "Access your license key, official download link, and tax receipt immediately in your dashboard.",
    icon: KeyRound,
  },
];

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    db.listProducts(),
    db.listCategories(),
  ]);

  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 4);
  const bestSellingProducts = products
    .filter((p) => p.isBestSelling)
    .sort((a, b) => b.salesCount - a.salesCount)
    .slice(0, 4);

  return (
    <div className="bg-white">
      {/* B. HERO SECTION */}
      <section className="border-b border-slate-200 bg-[#F8FAFC]">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#101828] shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
                Trusted Digital Software Marketplace
              </div>

              <h1 className="text-4xl font-bold tracking-tight text-[#101828] sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
                Discover the Right Software to Grow Your Business.
              </h1>

              <p className="text-base sm:text-lg text-[#344054] leading-relaxed max-w-xl">
                Explore powerful software solutions designed to simplify your
                workflow, boost productivity, and accelerate your growth.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link
                  href="/software"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 transition-colors"
                >
                  Explore Software
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/categories"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-[#101828] hover:bg-slate-50 transition-colors"
                >
                  View Categories
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-3 text-xs font-medium text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  100% Genuine Licenses
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Instant Digital Delivery
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Razorpay &amp; Stripe Checkout
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <HeroDashboardPreview />
            </div>
          </div>
        </div>
      </section>

      {/* C. FEATURED SOFTWARE */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Curated Selection
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
                Featured Software
              </h2>
              <p className="mt-2 text-sm text-[#344054] max-w-2xl">
                High-impact tools for startups, agencies, and growing enterprises.
                Sample catalog listings are clearly marked as Demo Products until
                live vendor keys are added.
              </p>
            </div>
            <Link
              href="/software"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-blue-700 shrink-0"
            >
              View all software
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* D. SOFTWARE CATEGORIES */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Browse by Solution
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
                Software Categories
              </h2>
              <p className="mt-2 text-sm text-[#344054] max-w-2xl">
                Explore eight specialized software verticals tailored for every
                department in your organization.
              </p>
            </div>
            <Link
              href="/categories"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-blue-700 shrink-0"
            >
              All categories
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/software?category=${cat.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 card-hover flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] border border-blue-100 group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                      <CategoryIcon name={cat.icon} className="h-5 w-5" />
                    </div>
                    <span className="rounded-full bg-[#F8FAFC] border border-slate-200 px-2.5 py-0.5 text-xs font-semibold text-[#101828]">
                      {cat.productCount ?? 0}{" "}
                      {(cat.productCount ?? 0) === 1 ? "Product" : "Products"}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-[#101828] group-hover:text-[#2563EB] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="mt-2 text-sm text-[#344054] leading-relaxed">
                    {cat.description}
                  </p>
                </div>

                <div className="mt-5 inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                  Explore category
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* E. WHY CHOOSE US */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Built for Trust
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
              Why Businesses Choose NEXORA
            </h2>
            <p className="mt-2 text-sm text-[#344054]">
              Procurement-grade security, transparent pricing, and instant digital
              fulfillment from day one.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_CHOOSE_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#2563EB] shadow-2xs">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-[#101828]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#344054]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. BEST SELLING PRODUCTS */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Most Popular
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
                Best Selling Products
              </h2>
              <p className="mt-2 text-sm text-[#344054]">
                Top-rated software licenses chosen by founders, freelancers, and
                operations teams.
              </p>
            </div>
            <Link
              href="/software?sort=popular"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-blue-700 shrink-0"
            >
              Browse best sellers
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellingProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* G. HOW IT WORKS */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Simple Licensing Workflow
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
              How It Works
            </h2>
            <p className="mt-2 text-sm text-[#344054]">
              Go from software discovery to active team deployment in three
              straightforward steps.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#101828] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-2xl font-bold text-slate-200">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#101828]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#344054]">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* H. CUSTOMER TESTIMONIALS */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Customer Stories
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
                Trusted by Modern Teams
              </h2>
            </div>
            <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-500">
              Sample Testimonials (Replace with verified customer reviews)
            </span>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {SAMPLE_TESTIMONIALS.map((t) => (
              <blockquote
                key={t.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: t.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="h-4 w-4 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-medium text-slate-400">
                      Sample
                    </span>
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#344054]">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-6 border-t border-slate-100 pt-4">
                  <p className="text-sm font-semibold text-[#101828]">
                    {t.name}
                  </p>
                  <p className="text-xs text-slate-500">{t.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* I. FAQ SECTION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
              Answers &amp; Licensing Details
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#101828] sm:text-3xl">
              Frequently Asked Questions
            </h2>
          </div>

          <FaqAccordion />
        </div>
      </section>

      {/* J. NEWSLETTER */}
      <section className="border-t border-slate-200 bg-[#F8FAFC] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border border-slate-200 bg-white p-8 sm:p-10 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                <ShoppingBag className="h-4 w-4" />
                Software Deals &amp; Releases
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#101828]">
                Stay ahead with new SaaS launches &amp; bundle pricing
              </h2>
              <p className="mt-2 text-sm text-[#344054]">
                Subscribe for monthly software roundups, security updates, and
                verified startup discounts. No spam, unsubscribe anytime.
              </p>
            </div>
            <NewsletterForm />
          </div>
        </div>
      </section>
    </div>
  );
}
