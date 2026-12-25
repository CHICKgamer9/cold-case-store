import { NextResponse } from "next/server";
import { BRAND } from "@/config/brand";
import { isResendConfigured, sendContactFormEmail } from "@/lib/resend";

export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { name?: string; email?: string; message?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = (body.name || "").trim();
  const email = (body.email || "").trim();
  const message = (body.message || "").trim();

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Please fill out all fields." }, { status: 400 });
  }

  if (!isResendConfigured()) {
    return NextResponse.json(
      {
        error: `Email sending is not configured yet (RESEND_API_KEY missing). Please email ${BRAND.contactEmail} directly.`,
      },
      { status: 503 }
    );
  }

  try {
    await sendContactFormEmail({ name, email, message });
    return NextResponse.json({ ok: true, message: "Dispatch sent! We'll reply soon." });
  } catch (err) {
    console.error("[contact] Failed to send email:", err);
    return NextResponse.json(
      { error: `Unable to send right now. Please email ${BRAND.contactEmail} directly.` },
      { status: 500 }
    );
  }
}
