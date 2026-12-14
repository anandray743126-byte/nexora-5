import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { generateRawToken, hashToken } from "@/lib/auth";
import { BRAND } from "@/config/brand";

const ForgotSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ForgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email." },
        { status: 400 }
      );
    }

    const user = await db.findUserByEmail(parsed.data.email);
    let devResetUrl: string | undefined;

    if (user) {
      const rawToken = generateRawToken();
      const tokenHash = hashToken(rawToken);
      const expiresAt = new Date(Date.now() + 1000 * 60 * 30).toISOString();

      await db.saveResetToken({
        tokenHash,
        userId: user.id,
        email: user.email,
        expiresAt,
        used: false,
      });

      const resetLink = `${BRAND.appUrl}/reset-password?token=${rawToken}`;
      console.info(`[NEXORA Password Reset] Reset link for ${user.email}: ${resetLink}`);

      // Expose preview reset link ONLY outside strict production SMTP delivery so local testing works cleanly
      if (process.env.NODE_ENV !== "production") {
        devResetUrl = `/reset-password?token=${rawToken}`;
      }
    }

    return NextResponse.json({
      message:
        "If an account exists for that email, a password reset link has been generated.",
      ...(devResetUrl ? { devResetUrl } : {}),
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to process request." },
      { status: 500 }
    );
  }
}
