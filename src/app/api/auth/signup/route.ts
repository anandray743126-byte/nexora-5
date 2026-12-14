import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { hashPassword, setSessionCookie } from "@/lib/auth";
import { getAdminEmails } from "@/lib/env";

const SignupSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z.string().trim().email("Please enter a valid email address."),
  company: z.string().trim().optional(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = SignupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid signup details." },
        { status: 400 }
      );
    }

    const emailLower = parsed.data.email.toLowerCase();
    const existing = await db.findUserByEmail(emailLower);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const adminEmails = getAdminEmails();
    const role = adminEmails.includes(emailLower) ? "admin" : "customer";

    const user = await db.createUser({
      name: parsed.data.name,
      email: emailLower,
      company: parsed.data.company,
      passwordHash: hashPassword(parsed.data.password),
      role,
    });

    await setSessionCookie(user);

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Registration failed." },
      { status: 500 }
    );
  }
}
