import { cookies } from "next/headers";
import { pool } from "../db";
import { BACKEND_URL } from "./config";
import { SESSION_COOKIE } from "./siwe";

/**
 * Who is asking, as the server sees it.
 *
 * The governance backend owns sessions and keeps them in the same Postgres
 * database this app keeps decisions in, so the session cookie is looked up
 * there directly. The routes that write (a vote, a new decision, a file) and
 * the routes that spend the model's time all go through this, instead of
 * trusting whatever account id the page sends in the request body.
 */
export async function sessionAddress(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { rows } = await pool.query<{ address: string | null }>(
      "SELECT address FROM sessions WHERE id = $1 AND expires_at > $2",
      [token, Math.floor(Date.now() / 1000)],
    );
    return rows[0]?.address ?? null;
  } catch {
    // No sessions table means this app was pointed at a database the backend
    // does not share. Nobody is signed in as far as this server can tell.
    return null;
  }
}

export interface Membership {
  status: "member" | "pending" | "none";
  canVote?: boolean;
  canCreateProposals?: boolean;
}

/** The signed-in account's standing in one community, asked of the backend with the caller's own cookie. */
export async function membershipIn(communityId: string): Promise<Membership> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return { status: "none" };
  try {
    const response = await fetch(`${BACKEND_URL}/api/communities/${encodeURIComponent(communityId)}/membership`, {
      headers: { Cookie: `${SESSION_COOKIE}=${token}` },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return { status: "none" };
    return (await response.json()) as Membership;
  } catch {
    return { status: "none" };
  }
}
