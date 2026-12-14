import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdminApi } from "@/lib/admin-guard";
import { db } from "@/lib/db";

const RoleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["customer", "admin"]),
});

export async function PATCH(req: Request) {
  const guard = await requireAdminApi();
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = await req.json();
    const parsed = RoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid role update." }, { status: 400 });
    }

    if (parsed.data.userId === guard.session.userId && parsed.data.role !== "admin") {
      return NextResponse.json(
        { error: "You cannot demote your own admin account." },
        { status: 400 }
      );
    }

    const user = await db.updateUser(parsed.data.userId, {
      role: parsed.data.role,
    });
    return NextResponse.json({ user });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Role update failed." },
      { status: 500 }
    );
  }
}
