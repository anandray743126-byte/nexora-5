import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Name is required."),
  email: z.string().trim().email("Valid email is required."),
  company: z.string().trim().optional(),
  subject: z.string().trim().min(3, "Subject is required."),
  message: z.string().trim().min(10, "Please provide more details (min 10 chars)."),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ContactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid contact form data." },
        { status: 400 }
      );
    }

    const saved = await db.saveContactMessage(parsed.data);
    return NextResponse.json({ message: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unable to submit message." },
      { status: 500 }
    );
  }
}
