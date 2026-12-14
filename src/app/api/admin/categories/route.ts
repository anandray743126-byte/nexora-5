import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-guard";
import { db } from "@/lib/db";
import { slugify } from "@/lib/format";

const CategorySchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().min(5),
  icon: z.string().trim().default("Layers"),
});

export async function POST(req: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await req.json();
    const parsed = CategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid category." },
        { status: 400 }
      );
    }

    const category = await db.createCategory({
      slug: slugify(parsed.data.name),
      name: parsed.data.name,
      description: parsed.data.description,
      icon: parsed.data.icon,
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Category creation failed." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Category id required." }, { status: 400 });
    }
    await db.deleteCategory(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Delete failed." },
      { status: 500 }
    );
  }
}
