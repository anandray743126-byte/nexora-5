import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { CategoryIcon } from "@/components/CategoryIcon";

export const metadata: Metadata = {
  title: "Software Categories",
  description:
    "Explore software solutions across business, productivity, AI, marketing, design, development, security, and accounting.",
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  const categories = await db.listCategories();

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
            Directory
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#101828] sm:text-4xl">
            Software Categories
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#344054]">
            Choose a software category to compare verified tools, licensing
            models, and instant digital downloads.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/software?category=${cat.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 card-hover"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white border border-slate-200 text-[#2563EB] group-hover:bg-[#2563EB] group-hover:text-white transition-colors">
                    <CategoryIcon name={cat.icon} className="h-6 w-6" />
                  </div>
                  <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-[#101828]">
                    {cat.productCount ?? 0}{" "}
                    {(cat.productCount ?? 0) === 1 ? "Product" : "Products"}
                  </span>
                </div>

                <h2 className="mt-5 text-lg font-bold text-[#101828] group-hover:text-[#2563EB] transition-colors">
                  {cat.name}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#344054]">
                  {cat.description}
                </p>
              </div>

              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB]">
                Browse {cat.name}
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
