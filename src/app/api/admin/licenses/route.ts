import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { generateLicenseKey } from "@/lib/auth";

const CreateLicenseSchema = z.object({
  productId: z.string().min(1),
  licenseKey: z.string().trim().optional(),
  maxActivations: z.number().int().min(1).max(1000).default(1),
  userEmail: z.string().trim().email().optional().or(z.literal("")),
});

const PatchLicenseSchema = z.object({
  licenseId: z.string().min(1),
  status: z.enum(["active", "revoked", "available"]),
});

export async function POST(req: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await req.json();
    const parsed = CreateLicenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid license fields." },
        { status: 400 }
      );
    }

    const product = await db.getProductById(parsed.data.productId);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    let targetUserId = "";
    if (parsed.data.userEmail) {
      const targetUser = await db.findUserByEmail(parsed.data.userEmail);
      if (!targetUser) {
        return NextResponse.json(
          { error: "No customer found with that email." },
          { status: 404 }
        );
      }
      targetUserId = targetUser.id;
    }

    const license = await db.createManualLicense({
      licenseKey:
        parsed.data.licenseKey ||
        generateLicenseKey(product.slug, product.isDemo),
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      orderId: "",
      userId: targetUserId,
      status: targetUserId ? "active" : "available",
      activationsUsed: 0,
      maxActivations: parsed.data.maxActivations,
      licenseType: product.licenseInfo?.type || "Commercial License",
      downloadUrl: product.downloadUrl,
      isDemo: product.isDemo,
      expiresAt: null,
    });

    return NextResponse.json({ license }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create license." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await req.json();
    const parsed = PatchLicenseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid license status payload." },
        { status: 400 }
      );
    }
    const license = await db.updateLicenseStatus(
      parsed.data.licenseId,
      parsed.data.status
    );
    return NextResponse.json({ license });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update license." },
      { status: 500 }
    );
  }
}
