import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { db } from "@/lib/db";

export async function GET() {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const [products, categories, orders, users, licenses] = await Promise.all([
      db.listProducts(),
      db.listCategories(),
      db.listAllOrders(),
      db.listUsers(),
      db.listAllLicenses(),
    ]);

    const paidOrders = orders.filter(
      (o) => o.status === "paid" || o.status === "fulfilled"
    );

    const revenueInr = paidOrders
      .filter((o) => o.currency === "INR")
      .reduce((sum, o) => sum + o.totalAmount, 0);
    const revenueUsd = paidOrders
      .filter((o) => o.currency === "USD")
      .reduce((sum, o) => sum + o.totalAmount, 0);

    return NextResponse.json({
      stats: {
        totalProducts: products.length,
        totalCategories: categories.length,
        totalOrders: orders.length,
        totalCustomers: users.length,
        activeLicenses: licenses.filter((l) => l.status === "active").length,
        revenueInr,
        revenueUsd,
      },
      products,
      categories,
      orders,
      users,
      licenses,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Failed to load admin overview.",
      },
      { status: 500 }
    );
  }
}
