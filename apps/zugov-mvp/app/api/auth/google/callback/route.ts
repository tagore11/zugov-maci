import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { BackendUnavailableError, openBackendSession, withSession } from "@/lib/auth/bridge";
import { googleClient, publicOrigin } from "@/lib/auth/config";
import { accountForEmail, normaliseEmail } from "@/lib/auth/identity";

export const dynamic = "force-dynamic";

const STATE_COOKIE = "zugov.oauth";
const GOOGLE_KEYS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));

/**
 * Google sends the browser back here with a one-time code.
 *
 * The code is exchanged server to server, the id token's signature is checked
 * against Google's published keys, and the email in it is accepted only if
 * Google says it has verified it. From there it is the same account an email
 * code for that address would open (lib/auth/identity.ts).
 *
 * Every failure lands on the home page with a short reason in the query
 * string, which the sign-in panel turns into a sentence in the reader's
 * language. Nothing about why is echoed from Google's response.
 */
export async function GET(request: Request) {
  const origin = publicOrigin(request);
  const fail = (reason: string) => NextResponse.redirect(`${origin}/?signin=${reason}`);

  const client = googleClient();
  if (!client) return fail("google_off");

  const url = new URL(request.url);
  const code = url.searchParams.get("code") ?? "";
  const state = url.searchParams.get("state") ?? "";
  const expected = (await cookies()).get(STATE_COOKIE)?.value ?? "";
  if (!code || !state || !sameString(state, expected)) return fail("google_failed");

  let email: string;
  try {
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: client.id,
        client_secret: client.secret,
        redirect_uri: `${origin}/api/auth/google/callback`,
        grant_type: "authorization_code",
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!tokenResponse.ok) return fail("google_failed");
    const { id_token: idToken } = (await tokenResponse.json()) as { id_token?: string };
    if (!idToken) return fail("google_failed");

    const { payload } = await jwtVerify(idToken, GOOGLE_KEYS, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: client.id,
    });
    if (typeof payload.email !== "string" || payload.email_verified !== true) return fail("google_unverified");
    email = normaliseEmail(payload.email);
  } catch {
    return fail("google_failed");
  }

  try {
    const session = await openBackendSession(accountForEmail(email), origin);
    const response = withSession(NextResponse.redirect(`${origin}/`), {
      token: session.token,
      method: "google",
      label: email,
    });
    response.cookies.delete({ name: STATE_COOKIE, path: "/api/auth/google" });
    return response;
  } catch (cause) {
    if (cause instanceof BackendUnavailableError) return fail("backend_down");
    throw cause;
  }
}

function sameString(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
