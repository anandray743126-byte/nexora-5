import type { Metadata } from "next";
import { db } from "@/lib/db";
import { SoftwareCatalogClient } from "@/components/SoftwareCatalogClient";

export const metadata: Metadata = {
  title: "All Software",
  description:
    "Search, filter, and compare verified digital software products, SaaS tools, and business licenses.",
};

export const dynamic = "force-dynamic";

export default async function SoftwarePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; sort?: string; q?: string }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    db.listProducts(),
    db.listCategories(),
  ]);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Software Catalog
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl">
            All Software &amp; Digital Licenses
          </h1>
          <p className="mt-2.5 text-sm sm:text-base text-[#344054]">
            Browse verified SaaS platforms, desktop productivity tools, and
            developer software ready for instant digital delivery.
          </p>
        </div>

        <SoftwareCatalogClient
          initialProducts={products}
          categories={categories}
          initialCategory={params.category || "all"}
          initialSort={params.sort || "popular"}
          initialQuery={params.q || ""}
        />
      </div>
    </div>
  );
}
