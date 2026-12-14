import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [user, orders, licenses, wishlistIds, products] = await Promise.all([
      db.findUserById(session.userId),
      db.listOrdersByUser(session.userId),
      db.listLicensesByUser(session.userId),
      db.getWishlistProductIds(session.userId),
      db.listProducts(),
    ]);

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

    return NextResponse.json({
      user,
      orders,
      licenses,
      wishlistProducts,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load customer dashboard.",
      },
      { status: 500 }
    );
  }
}
