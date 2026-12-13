"use client";

import { useEffect, useState } from "react";
import { useConnect, useAccount, useDisconnect } from "wagmi";
import { shortAddress, useSession } from "@/lib/session";
import { useCopy } from "@/lib/i18n/client";
import { Button } from "./ui";

/**
 * Signing in.
 *
 * Most people who arrive here have an email address and no wallet, so that is
 * what the panel leads with: Google if this server has it set up, then a code
 * by email. A wallet, and the key that lives only in this browser, are one
 * line further down for the people who want them.
 *
 * With a wallet, connecting and signing stay two visible steps. Wallet UIs
 * usually collapse them into one button, which leaves a person wondering why a
 * second popup appeared. Connecting grants this page the right to see an
 * address; signing proves the address belongs to whoever is at the keyboard.
 */
export function WalletBar() {
  const copy = useCopy();
  const { connect, connectors, isPending } = useConnect();
  const { address: connected, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const session = useSession();
  const { address, method, label, isSignedIn, isSigning, error } = session;

  const [methods, setMethods] = useState<{ email: boolean; google: boolean } | null>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [showOther, setShowOther] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/auth/methods")
      .then((response) => response.json())
      .then((data: { email: boolean; google: boolean }) => alive && setMethods(data))
      .catch(() => alive && setMethods({ email: false, google: false }));
    return () => {
      alive = false;
    };
  }, []);

  // The Google round trip comes back to the home page with a reason when it fails.
  const { setError } = session;
  useEffect(() => {
    const reason = new URLSearchParams(window.location.search).get("signin");
    if (!reason) return;
    const messages: Record<string, string> = {
      google_off: copy.auth.googleNotConfigured,
      google_failed: copy.auth.googleFailed,
      google_unverified: copy.auth.googleUnverified,
      backend_down: copy.auth.backendDown,
    };
    setError(messages[reason] ?? copy.auth.googleFailed);
    window.history.replaceState(null, "", window.location.pathname);
  }, [copy, setError]);

  const injected = connectors.find((connector) => connector.type === "injected") ?? connectors[0];

  if (isSignedIn && address) {
    const note =
      method === "local"
        ? copy.wallet.localAccountNote
        : method === "email"
          ? copy.auth.methodEmail
          : method === "google"
            ? copy.auth.methodGoogle
            : null;
    return (
      <div className="flex flex-wrap items-center gap-3">
        {label ? (
          <span className="text-[14px] font-medium">{label}</span>
        ) : (
          <span className="font-mono text-[12px] text-ink-soft">{shortAddress(address)}</span>
        )}
        {note ? <span className="text-[13px] text-ink-faint">{note}</span> : null}
        <button
          type="button"
          onClick={() => {
            void session.signOut();
            disconnect();
          }}
          className="tap text-[14px] text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          {copy.wallet.signOut}
        </button>
      </div>
    );
  }

  if (isConnected && connected) {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={() => void session.signIn()} disabled={isSigning}>
            {isSigning ? copy.wallet.walletSigning : copy.wallet.walletSign}
          </Button>
          <span className="font-mono text-[12px] text-ink-faint">{shortAddress(connected)}</span>
        </div>
        {/* The wallet's own prompt has to stay ASCII to remain a valid sign-in
            message, so the fuller explanation lives here instead. */}
        <p className="max-w-[62ch] text-[14px] leading-relaxed text-ink-soft">{copy.wallet.walletSignatureExplanation}</p>
        {error ? <p className="text-[14px] text-alarm">{error}</p> : null}
      </div>
    );
  }

  const hasAccountSignIn = methods?.email || methods?.google;
  const otherVisible = showOther || (methods !== null && !hasAccountSignIn);

  return (
    <div className="max-w-[26rem] space-y-4">
      {methods?.google ? (
        // A plain navigation, not a fetch: the browser has to leave for Google and come back.
        <a
          href="/api/auth/google/start"
          className="tap flex min-h-[44px] items-center justify-center rounded-[2px] border border-ink bg-ink px-5 text-[15px] font-medium text-on-ink"
        >
          {copy.auth.google}
        </a>
      ) : null}

      {methods?.email ? (
        codeSent ? (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              void session.submitEmailCode(email, code);
            }}
          >
            <p className="text-[14px] leading-relaxed text-ink-soft">{copy.auth.codeSentTo(email.trim())}</p>
            <label className="block">
              <span className="mb-1.5 block text-[14px] font-medium">{copy.auth.codeLabel}</span>
              <input
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                className="w-full rounded-[2px] border border-line bg-sunk px-4 py-3 font-mono text-[18px] tracking-[0.3em] placeholder:text-ink-faint focus:border-ink focus:outline-none"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={isSigning || code.length !== 6}>
                {isSigning ? copy.auth.entering : copy.auth.enter}
              </Button>
              <button
                type="button"
                onClick={() => {
                  setCodeSent(false);
                  setCode("");
                  setError(null);
                }}
                className="tap text-[14px] text-ink-soft underline underline-offset-4 hover:text-ink"
              >
                {copy.auth.useDifferentEmail}
              </button>
            </div>
          </form>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              void session.requestEmailCode(email).then((sent) => sent && setCodeSent(true));
            }}
          >
            <label className="block">
              <span className="mb-1.5 block text-[14px] font-medium">{copy.auth.emailLabel}</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                placeholder={copy.auth.emailPlaceholder}
                className="w-full rounded-[2px] border border-line bg-sunk px-4 py-3 text-[16px] placeholder:text-ink-faint focus:border-ink focus:outline-none"
              />
            </label>
            <Button type="submit" kind={methods.google ? "quiet" : "primary"} disabled={isSigning || !email.includes("@")}>
              {isSigning ? copy.auth.sendingCode : copy.auth.sendCode}
            </Button>
          </form>
        )
      ) : null}

      {error ? <p className="text-[14px] text-alarm">{error}</p> : null}

      {hasAccountSignIn ? (
        <p className="text-[13px] leading-relaxed text-ink-faint">{copy.auth.privacyNote}</p>
      ) : null}

      {hasAccountSignIn ? (
        <button
          type="button"
          onClick={() => setShowOther((open) => !open)}
          aria-expanded={otherVisible}
          className="tap text-[14px] text-ink-soft underline underline-offset-4 hover:text-ink"
        >
          {otherVisible ? copy.auth.fewerWays : copy.auth.otherWays}
        </button>
      ) : null}

      {otherVisible ? (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Button
              kind={hasAccountSignIn ? "quiet" : "primary"}
              onClick={() => void session.signInWithoutWallet()}
              disabled={isSigning}
            >
              {isSigning ? copy.wallet.signingIn : copy.wallet.signInWithoutWallet}
            </Button>
            {injected ? (
              <Button kind="quiet" onClick={() => connect({ connector: injected })} disabled={isPending}>
                {isPending ? copy.wallet.walletConnecting : copy.wallet.walletConnect}
              </Button>
            ) : null}
          </div>
          <p className="text-[13px] leading-relaxed text-ink-faint">{copy.wallet.noWalletExplanation}</p>
        </div>
      ) : null}
    </div>
  );
}
