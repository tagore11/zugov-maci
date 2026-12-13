import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { googleClient, publicOrigin } from "@/lib/auth/config";

export const dynamic = "force-dynamic";

const STATE_COOKIE = "zugov.oauth";

/**
 * Sends the browser to Google.
 *
 * Only `openid email` is asked for. The address is all sign-in needs, and a
 * governance tool has no use for someone's name, picture or contacts.
 */
export async function GET(request: Request) {
  const client = googleClient();
  const origin = publicOrigin(request);
  if (!client) return NextResponse.redirect(`${origin}/?signin=google_off`);

  const state = randomBytes(16).toString("hex");
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.searchParams.set("client_id", client.id);
  url.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email");
  url.searchParams.set("state", state);
  url.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(url.toString());
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/auth/google",
    maxAge: 600,
  });
  return response;
}
