import { createSiweMessage } from "viem/siwe";
import type { PrivateKeyAccount } from "viem/accounts";
import { NextResponse } from "next/server";
import { BACKEND_URL } from "./config";
import {
  SESSION_COOKIE,
  SESSION_TTL_SECONDS,
  SIGN_IN_CHAIN_ID,
  SIWE_STATEMENT,
  WHO_COOKIE,
  type SignInMethod,
} from "./siwe";

/**
 * Opens a governance-backend session for a server-derived account.
 *
 * The backend's sign-in is two calls: ask for a nonce, send back a signed
 * message containing it. A browser wallet does that dance from the page. For
 * email and Google sign-in this file does it from the server, with the account
 * from lib/auth/identity.ts, and hands the resulting session cookie to the
 * browser. The backend is not changed and cannot tell the difference.
 */

export class BackendUnavailableError extends Error {}

export async function openBackendSession(
  account: PrivateKeyAccount,
  origin: string,
): Promise<{ address: string; token: string }> {
  let token: string;
  let nonce: string;
  try {
    const nonceResponse = await fetch(`${BACKEND_URL}/api/auth/nonce`, { signal: AbortSignal.timeout(8000) });
    if (!nonceResponse.ok) throw new Error(`nonce ${nonceResponse.status}`);
    token = readSessionToken(nonceResponse);
    nonce = ((await nonceResponse.json()) as { nonce: string }).nonce;
  } catch (cause) {
    throw new BackendUnavailableError(cause instanceof Error ? cause.message : "nonce request failed");
  }

  const url = new URL(origin);
  const message = createSiweMessage({
    address: account.address,
    chainId: SIGN_IN_CHAIN_ID,
    domain: url.host,
    nonce,
    uri: url.origin,
    version: "1",
    statement: SIWE_STATEMENT,
  });
  const signature = await account.signMessage({ message });

  let verify: Response;
  try {
    verify = await fetch(`${BACKEND_URL}/api/auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: `${SESSION_COOKIE}=${token}` },
      body: JSON.stringify({ message, signature }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (cause) {
    throw new BackendUnavailableError(cause instanceof Error ? cause.message : "verify request failed");
  }
  if (!verify.ok) throw new BackendUnavailableError(`verify ${verify.status}`);

  const { address } = (await verify.json()) as { address: string };
  return { address, token };
}

function readSessionToken(response: Response): string {
  for (const cookie of response.headers.getSetCookie()) {
    const match = cookie.match(new RegExp(`^${SESSION_COOKIE}=([^;]+)`));
    if (match) return match[1];
  }
  throw new Error("the backend did not set a session cookie");
}

/**
 * Puts the session on the browser.
 *
 * The session cookie is ours to set because every backend request from the
 * page goes through this origin's /ag rewrite. SameSite=Lax, not Strict: the
 * Google flow ends in a redirect from accounts.google.com, and a Strict cookie
 * set on that response is not sent on the navigation that follows it.
 */
export function withSession<T>(
  response: NextResponse<T>,
  session: { token: string; method: SignInMethod; label: string },
): NextResponse<T> {
  const secure = process.env.NODE_ENV === "production";
  response.cookies.set(SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  response.cookies.set(WHO_COOKIE, JSON.stringify({ method: session.method, label: session.label }), {
    httpOnly: false,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}
