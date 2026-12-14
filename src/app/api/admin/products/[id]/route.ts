import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-guard";
import { db } from "@/lib/db";

const PatchProductSchema = z.object({
  name: z.string().trim().min(2).optional(),
  tagline: z.string().trim().min(3).optional(),
  shortDescription: z.string().trim().min(10).optional(),
  description: z.string().trim().min(15).optional(),
  categorySlug: z.string().trim().optional(),
  developer: z.string().trim().optional(),
  version: z.string().trim().optional(),
  originalPriceInr: z.number().min(0).optional(),
  discountedPriceInr: z.number().min(0).optional(),
  originalPriceUsd: z.number().min(0).optional(),
  discountedPriceUsd: z.number().min(0).optional(),
  availability: z
    .enum(["instant_delivery", "in_stock", "limited_seats", "out_of_stock"])
    .optional(),
  isFeatured: z.boolean().optional(),
  isBestSelling: z.boolean().optional(),
  isDemo: z.boolean().optional(),
  imageUrl: z.string().trim().optional(),
  downloadUrl: z.string().trim().optional(),
  features: z.array(z.string().trim().min(1)).optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = PatchProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update data." },
        { status: 400 }
      );
    }

    const patch: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.categorySlug) {
      const cats = await db.listCategories();
      const cat = cats.find((c) => c.slug === parsed.data.categorySlug);
      if (cat) {
        patch.categoryName = cat.name;
      }
    }
    if (parsed.data.imageUrl) {
      patch.galleryUrls = [parsed.data.imageUrl];
    }

    const updated = await db.updateProduct(id, patch);
    return NextResponse.json({ product: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const { id } = await params;
    await db.deleteProduct(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete product." },
      { status: 500 }
    );
  }
}
