import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import nodemailer from "nodemailer";
import { ensureSchema, pool } from "../db";
import { identitySecret, smtpConfigured } from "./config";
import { normaliseEmail } from "./identity";

/**
 * One-time sign-in codes by email.
 *
 * Six digits, good for ten minutes, five tries. One code per address at a
 * time, and a new one can be asked for once a minute. Neither the address nor
 * the code is stored: the table holds an HMAC of each, so a copy of the
 * database is not a list of who signed in.
 */

const CODE_TTL_SECONDS = 600;
const RESEND_AFTER_SECONDS = 60;
const MAX_ATTEMPTS = 5;

export type StartResult = "sent" | "too_soon" | "mail_failed" | "not_configured";
export type CheckResult = "ok" | "wrong" | "expired" | "too_many";

function mac(purpose: string, value: string): string {
  const secret = identitySecret();
  if (!secret) throw new Error("ZUGOV_IDENTITY_SECRET is not set");
  return createHmac("sha256", secret).update(`${purpose}:${value}`).digest("hex");
}

const now = (): number => Math.floor(Date.now() / 1000);

export async function startEmailCode(
  email: string,
  mail: { subject: (code: string) => string; body: (code: string) => string },
): Promise<StartResult> {
  await ensureSchema();
  const address = normaliseEmail(email);
  const emailHash = mac("email", address);

  const existing = await pool.query<{ sent_at: string }>("SELECT sent_at FROM mvp_login_codes WHERE email_hash = $1", [
    emailHash,
  ]);
  if (existing.rows[0] && now() - Number(existing.rows[0].sent_at) < RESEND_AFTER_SECONDS) return "too_soon";

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");

  if (smtpConfigured()) {
    try {
      const transport = nodemailer.createTransport(process.env.SMTP_URL as string);
      await transport.sendMail({
        from: process.env.MAIL_FROM?.trim() || "ZuGov <no-reply@zugov.xyz>",
        to: address,
        subject: mail.subject(code),
        text: mail.body(code),
      });
    } catch (cause) {
      console.error("[zugov] sign-in mail failed:", cause instanceof Error ? cause.message : cause);
      return "mail_failed";
    }
  } else if (process.env.NODE_ENV !== "production") {
    // Development only. A production server without SMTP refuses instead (see emailSignInEnabled).
    console.info(`[zugov] sign-in code for ${address}: ${code}`);
  } else {
    return "not_configured";
  }

  await pool.query(
    `INSERT INTO mvp_login_codes (email_hash, code_hash, expires_at, sent_at, attempts)
     VALUES ($1, $2, $3, $4, 0)
     ON CONFLICT (email_hash) DO UPDATE SET
       code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at, sent_at = EXCLUDED.sent_at, attempts = 0`,
    [emailHash, mac("code", `${address}:${code}`), now() + CODE_TTL_SECONDS, now()],
  );
  return "sent";
}

export async function checkEmailCode(email: string, code: string): Promise<CheckResult> {
  await ensureSchema();
  const address = normaliseEmail(email);
  const emailHash = mac("email", address);

  // Count the attempt first, in one statement, so parallel guesses cannot each read "four so far".
  const { rows } = await pool.query<{ code_hash: string; expires_at: string; attempts: number }>(
    "UPDATE mvp_login_codes SET attempts = attempts + 1 WHERE email_hash = $1 RETURNING code_hash, expires_at, attempts",
    [emailHash],
  );
  const row = rows[0];
  if (!row) return "expired";
  if (Number(row.expires_at) < now()) {
    await pool.query("DELETE FROM mvp_login_codes WHERE email_hash = $1", [emailHash]);
    return "expired";
  }
  if (row.attempts > MAX_ATTEMPTS) {
    await pool.query("DELETE FROM mvp_login_codes WHERE email_hash = $1", [emailHash]);
    return "too_many";
  }

  const given = Buffer.from(mac("code", `${address}:${code.replace(/\D/g, "")}`), "hex");
  const stored = Buffer.from(row.code_hash, "hex");
  if (given.length !== stored.length || !timingSafeEqual(given, stored)) return "wrong";

  await pool.query("DELETE FROM mvp_login_codes WHERE email_hash = $1", [emailHash]);
  return "ok";
}
