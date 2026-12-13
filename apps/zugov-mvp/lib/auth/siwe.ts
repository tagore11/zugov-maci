/**
 * The sentence shown while asking for a signature. ASCII only.
 *
 * EIP-4361 restricts the statement to reserved and unreserved characters, which
 * excludes any accented letter. A statement with one made the backend's parser
 * reject the message outright with "Invalid SIWE message format", and a wallet
 * that cannot parse a sign-in message stops rendering its recognisable sign-in
 * screen and falls back to showing raw text, which is exactly the wrong thing
 * to show someone at the moment they are asked to sign.
 *
 * It stays English in both interface languages for the same reason. The longer
 * explanation belongs on our own page, next to the button, where it can be
 * written properly in either language.
 */
export const SIWE_STATEMENT = "Sign in to ZuGov. This is not a transaction and costs no gas.";

/** The chain id written into sign-in messages that no wallet chose (Scroll Sepolia). */
export const SIGN_IN_CHAIN_ID = 534351;

/** Name of the governance backend's session cookie. */
export const SESSION_COOKIE = "zugov_session";
/** Readable by the page: how this browser signed in and what to call the account. Never trusted by the server. */
export const WHO_COOKIE = "zugov.who";
export const SESSION_TTL_SECONDS = 86400;

export type SignInMethod = "wallet" | "local" | "email" | "google";
