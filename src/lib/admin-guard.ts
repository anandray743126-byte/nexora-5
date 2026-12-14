import { NextResponse } from "next/server";
import { getSession, type SessionPayload } from "@/lib/auth";
import { db } from "@/lib/db";

export async function requireAdminApi(): Promise<
  | { session: SessionPayload; errorResponse?: never }
  | { session?: never; errorResponse: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  const user = await db.findUserById(session.userId);
  if (!user || user.role !== "admin") {
    return {
      errorResponse: NextResponse.json(
        { error: "Forbidden: Administrator access required." },
        { status: 403 }
      ),
    };
  }

  return { session };
}
