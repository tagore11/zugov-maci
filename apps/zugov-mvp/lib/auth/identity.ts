import { createHmac } from "node:crypto";
import { privateKeyToAccount, type PrivateKeyAccount } from "viem/accounts";
import { identitySecret } from "./config";

/**
 * An account for someone who signed in with an email address.
 *
 * Everything downstream of sign-in (membership, tiers, ballots, receipts) is
 * keyed by a wallet address, and the governance backend only knows how to
 * open a session for whoever signs its message. Rather than teach the backend
 * a second kind of identity, an email address is turned into a key:
 *
 *     key = HMAC-SHA256(ZUGOV_IDENTITY_SECRET, "zugov-identity-v1:" + email)
 *
 * The same email always gives the same address, so a person keeps their
 * memberships and can replace their own vote from any device. Google sign-in
 * resolves to the same email and therefore to the same account.
 *
 * What this is honest about:
 *
 *  - The key is derived on the server, so whoever holds the secret can sign in
 *    as any email user. That is the same trust a conventional login system
 *    asks for, and it is weaker than a wallet the person holds themselves. The
 *    wallet path is still there for anyone who wants that guarantee.
 *  - These accounts never hold funds and never sign transactions. The key is
 *    used for one thing, the sign-in message.
 *  - The email address is not stored. Only the derived address reaches the
 *    backend, and it cannot be turned back into an email without the secret.
 *  - Changing or losing the secret changes every email user's address. Back it
 *    up like a database.
 */
export function accountForEmail(email: string): PrivateKeyAccount {
  const secret = identitySecret();
  if (!secret) throw new Error("ZUGOV_IDENTITY_SECRET is not set");
  const key = createHmac("sha256", secret).update(`zugov-identity-v1:${normaliseEmail(email)}`).digest("hex");
  return privateKeyToAccount(`0x${key}`);
}

export function normaliseEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function looksLikeEmail(email: string): boolean {
  return /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email.trim());
}
