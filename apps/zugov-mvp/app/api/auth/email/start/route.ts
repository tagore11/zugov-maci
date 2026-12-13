import { NextResponse } from "next/server";
import { emailSignInEnabled } from "@/lib/auth/config";
import { startEmailCode } from "@/lib/auth/email-code";
import { looksLikeEmail } from "@/lib/auth/identity";
import { getCopy } from "@/lib/i18n/server";

export async function POST(request: Request) {
  const { copy } = await getCopy();
  if (!emailSignInEnabled()) return NextResponse.json({ error: copy.auth.mailNotConfigured }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as { email?: string };
  const email = (body.email ?? "").trim();
  if (!looksLikeEmail(email)) return NextResponse.json({ error: copy.auth.invalidEmail }, { status: 400 });

  const result = await startEmailCode(email, { subject: copy.auth.mailSubject, body: copy.auth.mailBody });
  if (result === "sent") return NextResponse.json({ ok: true });
  if (result === "too_soon") return NextResponse.json({ error: copy.auth.tooSoon }, { status: 429 });
  if (result === "not_configured") return NextResponse.json({ error: copy.auth.mailNotConfigured }, { status: 503 });
  return NextResponse.json({ error: copy.auth.mailFailed }, { status: 502 });
}
