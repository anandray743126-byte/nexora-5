import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession, setSessionCookie } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSystemCapabilities } from "@/lib/env";

export async function GET() {
  const capabilities = getSystemCapabilities();
  const session = await getSession();
  if (!session) {
    return NextResponse.json({
      user: null,
      wishlistIds: [],
      capabilities,
    });
  }

  const user = await db.findUserById(session.userId);
  if (!user) {
    return NextResponse.json({
      user: null,
      wishlistIds: [],
      capabilities,
    });
  }

  const wishlistIds = await db.getWishlistProductIds(user.id);
  return NextResponse.json({ user, wishlistIds, capabilities });
}

const ProfilePatchSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  company: z.string().trim().optional(),
});

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = ProfilePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid profile update." },
        { status: 400 }
      );
    }

    const updated = await db.updateUser(session.userId, {
      name: parsed.data.name,
      company: parsed.data.company || undefined,
    });
    await setSessionCookie(updated);
    return NextResponse.json({ user: updated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Update failed." },
      { status: 500 }
    );
  }
}
