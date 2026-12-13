import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { verifyMessage } from "viem";
import { accountForEmail, looksLikeEmail } from "../lib/auth/identity";
import { emailSignInEnabled, googleClient, publicOrigin } from "../lib/auth/config";

const SECRET = "a-test-secret-that-is-long-enough-to-count-0123456789";
const saved = { ...process.env };

beforeEach(() => {
  process.env.ZUGOV_IDENTITY_SECRET = SECRET;
});
afterEach(() => {
  process.env = { ...saved };
});

describe("an account for an email address", () => {
  it("is the same account every time, however the address is typed", () => {
    const first = accountForEmail("Ada@Example.org");
    expect(accountForEmail("  ada@example.org ").address).toBe(first.address);
    expect(accountForEmail("ada@example.org").address).toBe(first.address);
  });

  it("is a different account for a different address or a different secret", () => {
    const ada = accountForEmail("ada@example.org").address;
    expect(accountForEmail("ada@example.com").address).not.toBe(ada);
    process.env.ZUGOV_IDENTITY_SECRET = `${SECRET}-rotated`;
    expect(accountForEmail("ada@example.org").address).not.toBe(ada);
  });

  it("produces a signature the backend's check accepts", async () => {
    const account = accountForEmail("ada@example.org");
    const message = "Sign in to ZuGov.";
    const signature = await account.signMessage({ message });
    expect(await verifyMessage({ address: account.address, message, signature })).toBe(true);
  });

  it("refuses to derive anything without a secret", () => {
    delete process.env.ZUGOV_IDENTITY_SECRET;
    expect(() => accountForEmail("ada@example.org")).toThrow();
    process.env.ZUGOV_IDENTITY_SECRET = "short";
    expect(() => accountForEmail("ada@example.org")).toThrow();
  });

  it("knows an email address from something that is not one", () => {
    expect(looksLikeEmail("ada@example.org")).toBe(true);
    for (const bad of ["", "ada", "ada@", "@example.org", "ada@example", "a b@example.org"]) {
      expect(looksLikeEmail(bad)).toBe(false);
    }
  });
});

describe("what a deployment has switched on", () => {
  it("offers neither email nor Google without the identity secret", () => {
    delete process.env.ZUGOV_IDENTITY_SECRET;
    process.env.GOOGLE_CLIENT_ID = "id";
    process.env.GOOGLE_CLIENT_SECRET = "secret";
    process.env.SMTP_URL = "smtp://localhost";
    expect(emailSignInEnabled()).toBe(false);
    expect(googleClient()).toBeNull();
  });

  it("does not offer email in production until mail can be sent", () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    delete process.env.SMTP_URL;
    expect(emailSignInEnabled()).toBe(false);
    process.env.SMTP_URL = "smtp://user:pass@mail.example.org:587";
    expect(emailSignInEnabled()).toBe(true);
  });

  it("uses the configured public origin for redirects over whatever the request claims", () => {
    process.env.ZUGOV_PUBLIC_ORIGIN = "https://zugov.xyz/";
    const request = new Request("http://internal:3400/api/auth/google/start", { headers: { host: "evil.example" } });
    expect(publicOrigin(request)).toBe("https://zugov.xyz");
  });
});
