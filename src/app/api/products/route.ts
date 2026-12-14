import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const [products, categories] = await Promise.all([
      db.listProducts(),
      db.listCategories(),
    ]);
    return NextResponse.json({ products, categories });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load catalog." },
      { status: 500 }
    );
  }
}
