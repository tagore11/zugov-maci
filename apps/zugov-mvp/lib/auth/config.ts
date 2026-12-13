/**
 * What this deployment has switched on.
 *
 * Email and Google sign-in both need a secret that only the server knows (see
 * lib/auth/identity.ts), so neither is offered without it. Google also needs
 * an OAuth client. Email needs somewhere to send mail from, except in
 * development, where the code is printed to the server log instead.
 */

export const BACKEND_URL = process.env.ZUGOV_API_URL ?? "http://127.0.0.1:3001";

export function identitySecret(): string | null {
  const secret = process.env.ZUGOV_IDENTITY_SECRET?.trim() ?? "";
  return secret.length >= 32 ? secret : null;
}

export function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_URL?.trim());
}

export function emailSignInEnabled(): boolean {
  return identitySecret() !== null && (smtpConfigured() || process.env.NODE_ENV !== "production");
}

export function googleClient(): { id: string; secret: string } | null {
  const id = process.env.GOOGLE_CLIENT_ID?.trim() ?? "";
  const secret = process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "";
  return id && secret && identitySecret() !== null ? { id, secret } : null;
}

/**
 * The address this site is reached at, for OAuth redirects and sign-in messages.
 *
 * Set ZUGOV_PUBLIC_ORIGIN in production. Without it the request's own Host is
 * used, which is right on localhost and behind a proxy that forwards it, and
 * is not something to rely on for an OAuth redirect on a public server.
 */
export function publicOrigin(request: Request): string {
  const configured = process.env.ZUGOV_PUBLIC_ORIGIN?.trim().replace(/\/+$/, "");
  if (configured) return configured;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "localhost:3400";
  const local = host.startsWith("localhost") || host.startsWith("127.0.0.1") || host.startsWith("[::1]");
  const proto = request.headers.get("x-forwarded-proto") ?? (local ? "http" : "https");
  return `${proto}://${host}`;
}
