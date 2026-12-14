import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

const WishlistSchema = z.object({
  productId: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = WishlistSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
    }

    const wishlistIds = await db.toggleWishlist(
      session.userId,
      parsed.data.productId
    );
    return NextResponse.json({ wishlistIds });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Wishlist update failed." },
      { status: 500 }
    );
  }
}
