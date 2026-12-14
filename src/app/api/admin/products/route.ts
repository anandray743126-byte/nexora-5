import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";

const ProductSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().optional(),
  tagline: z.string().trim().min(3),
  shortDescription: z.string().trim().min(10),
  description: z.string().trim().min(15),
  categorySlug: z.string().trim().min(1),
  developer: z.string().trim().min(2),
  version: z.string().trim().default("1.0.0"),
  originalPriceInr: z.number().min(0),
  discountedPriceInr: z.number().min(0),
  originalPriceUsd: z.number().min(0),
  discountedPriceUsd: z.number().min(0),
  availability: z
    .enum(["instant_delivery", "in_stock", "limited_seats", "out_of_stock"])
    .default("instant_delivery"),
  isFeatured: z.boolean().default(false),
  isBestSelling: z.boolean().default(false),
  isDemo: z.boolean().default(false),
  imageUrl: z.string().trim().min(1),
  downloadUrl: z.string().trim().default(""),
  features: z.array(z.string().trim().min(1)).default([]),
  licenseType: z.string().trim().default("Annual Commercial License"),
  licenseDuration: z.string().trim().default("12 Months"),
  licenseDevices: z.string().trim().default("Up to 5 devices"),
  osRequirements: z.string().trim().default("Windows 10/11, macOS 13+, Web"),
});

export async function POST(req: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await req.json();
    const parsed = ProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid product fields." },
        { status: 400 }
      );
    }

    const categories = await db.listCategories();
    const cat = categories.find((c) => c.slug === parsed.data.categorySlug);
    if (!cat) {
      return NextResponse.json(
        { error: "Selected category does not exist." },
        { status: 400 }
      );
    }

    const finalSlug = slugify(parsed.data.slug || parsed.data.name);

    const created = await db.createProduct({
      slug: finalSlug,
      name: parsed.data.name,
      tagline: parsed.data.tagline,
      shortDescription: parsed.data.shortDescription,
      description: parsed.data.description,
      categorySlug: cat.slug,
      categoryName: cat.name,
      developer: parsed.data.developer,
      version: parsed.data.version,
      originalPriceInr: parsed.data.originalPriceInr,
      discountedPriceInr: parsed.data.discountedPriceInr,
      originalPriceUsd: parsed.data.originalPriceUsd,
      discountedPriceUsd: parsed.data.discountedPriceUsd,
      rating: 4.8,
      reviewCount: 0,
      salesCount: 0,
      isFeatured: parsed.data.isFeatured,
      isBestSelling: parsed.data.isBestSelling,
      isDemo: parsed.data.isDemo,
      availability: parsed.data.availability,
      imageUrl: parsed.data.imageUrl,
      galleryUrls: [parsed.data.imageUrl],
      features: parsed.data.features,
      systemRequirements: {
        os: parsed.data.osRequirements,
        processor: "Modern 64-bit CPU",
        memory: "4 GB RAM",
        storage: "500 MB free space",
        internet: "Required for activation",
      },
      licenseInfo: {
        type: parsed.data.licenseType,
        duration: parsed.data.licenseDuration,
        devices: parsed.data.licenseDevices,
        delivery: "Instant Digital Delivery",
        updates: "Included",
      },
      faqs: [],
      downloadUrl: parsed.data.downloadUrl,
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create product." },
      { status: 500 }
    );
  }
}
