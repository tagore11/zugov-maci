import { NextResponse } from "next/server";
import { BackendUnavailableError, openBackendSession, withSession } from "@/lib/auth/bridge";
import { emailSignInEnabled, publicOrigin } from "@/lib/auth/config";
import { checkEmailCode } from "@/lib/auth/email-code";
import { accountForEmail, looksLikeEmail, normaliseEmail } from "@/lib/auth/identity";
import { getCopy } from "@/lib/i18n/server";

export async function POST(request: Request) {
  const { copy } = await getCopy();
  if (!emailSignInEnabled()) return NextResponse.json({ error: copy.auth.mailNotConfigured }, { status: 503 });

  const body = (await request.json().catch(() => ({}))) as { email?: string; code?: string };
  const email = (body.email ?? "").trim();
  const code = (body.code ?? "").trim();
  if (!looksLikeEmail(email)) return NextResponse.json({ error: copy.auth.invalidEmail }, { status: 400 });

  const result = await checkEmailCode(email, code);
  if (result === "wrong") return NextResponse.json({ error: copy.auth.wrongCode }, { status: 400 });
  if (result === "expired") return NextResponse.json({ error: copy.auth.expiredCode }, { status: 400 });
  if (result === "too_many") return NextResponse.json({ error: copy.auth.tooManyAttempts }, { status: 429 });

  try {
    const session = await openBackendSession(accountForEmail(email), publicOrigin(request));
    return withSession(NextResponse.json({ address: session.address }), {
      token: session.token,
      method: "email",
      label: normaliseEmail(email),
    });
  } catch (cause) {
    if (cause instanceof BackendUnavailableError) {
      return NextResponse.json({ error: copy.auth.backendDown }, { status: 502 });
    }
    throw cause;
  }
}
