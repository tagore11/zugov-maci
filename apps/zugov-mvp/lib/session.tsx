"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAccount, useSignMessage } from "wagmi";
import { createSiweMessage } from "viem/siwe";
import { auth, BackendError } from "./ag/client";
import { getOrCreateLocalAccount } from "./localWallet";
import { SIGN_IN_CHAIN_ID, SIWE_STATEMENT, WHO_COOKIE, type SignInMethod } from "./auth/siwe";
import { useCopy } from "./i18n/client";

export { SIWE_STATEMENT };

/**
 * Who is signed in, held in one place.
 *
 * One provider, mounted once, rather than a hook each call site instantiates.
 * Several components need to know who is signed in, and independent copies of
 * this state would each run their own nonce request, with a later one able to
 * overwrite an earlier nonce before its signature came back.
 *
 * There are four ways in and one kind of session. A browser wallet and the
 * key kept in this browser sign the backend's message here on the page. Email
 * and Google are verified on this app's server, which signs the same message
 * with an account derived from the address (lib/auth/identity.ts). Either way
 * the result is the backend's session cookie and an address, and nothing
 * downstream can tell which door was used.
 */

interface SessionValue {
  address: string | null;
  method: SignInMethod | null;
  /** What to call the account on screen: the email it signed in with, when there is one. */
  label: string | null;
  isSignedIn: boolean;
  isConnecting: boolean;
  isSigning: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  signInWithoutWallet: () => Promise<void>;
  /** Ask for a code. Resolves true when one was sent. */
  requestEmailCode: (email: string) => Promise<boolean>;
  submitEmailCode: (email: string, code: string) => Promise<boolean>;
  setError: (message: string | null) => void;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<SessionValue | null>(null);

interface Who {
  method: SignInMethod;
  label: string;
}

function readWho(): Who | null {
  const entry = document.cookie.split("; ").find((part) => part.startsWith(`${WHO_COOKIE}=`));
  if (!entry) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(entry.slice(WHO_COOKIE.length + 1))) as Partial<Who>;
    return parsed.method ? { method: parsed.method, label: parsed.label ?? "" } : null;
  } catch {
    return null;
  }
}

function writeWho(who: Who | null): void {
  document.cookie = who
    ? `${WHO_COOKIE}=${encodeURIComponent(JSON.stringify(who))}; path=/; max-age=86400; samesite=lax`
    : `${WHO_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new BackendError(response.status, data.error ?? `Request failed (${response.status})`);
  return data;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const copy = useCopy();
  const { address, chainId, isConnecting } = useAccount();
  const { signMessageAsync } = useSignMessage();

  const [signedInAddress, setSignedInAddress] = useState<string | null>(null);
  const [who, setWho] = useState<Who | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The session cookie is the authority and the page cannot read it, so ask
  // the server once who this browser is. This is also what picks up a session
  // the Google redirect just set.
  useEffect(() => {
    let alive = true;
    fetch("/api/auth/session", { credentials: "same-origin" })
      .then((response) => response.json())
      .then((data: { address: string | null }) => {
        if (!alive) return;
        setSignedInAddress(data.address);
        setWho(data.address ? readWho() : null);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  // A wallet switched to another account is no longer the account that signed.
  useEffect(() => {
    if (!signedInAddress || who?.method !== "wallet") return;
    if (address && address.toLowerCase() !== signedInAddress.toLowerCase()) {
      setSignedInAddress(null);
      setWho(null);
      writeWho(null);
    }
  }, [address, signedInAddress, who]);

  const enter = useCallback((signedAddress: string, next: Who) => {
    setSignedInAddress(signedAddress);
    setWho(next);
    writeWho(next);
  }, []);

  const signIn = useCallback(async () => {
    if (!address || !chainId) {
      setError(copy.wallet.connectFirst);
      return;
    }
    setIsSigning(true);
    setError(null);
    try {
      const { nonce } = await auth.nonce();
      const message = createSiweMessage({
        address,
        chainId,
        domain: window.location.host,
        nonce,
        uri: window.location.origin,
        version: "1",
        statement: SIWE_STATEMENT,
      });
      const signature = await signMessageAsync({ message });
      const verified = await auth.verify(message, signature);
      enter(verified.address, { method: "wallet", label: "" });
    } catch (cause) {
      setError(
        cause instanceof BackendError
          ? cause.message
          : cause instanceof Error && cause.message.includes("User rejected")
            ? copy.wallet.declined
            : copy.wallet.failed,
      );
    } finally {
      setIsSigning(false);
    }
  }, [address, chainId, signMessageAsync, enter, copy]);

  // No wallet extension needed. A key lives only in this browser's localStorage (see
  // localWallet.ts) and signs the same SIWE message a real wallet would, so the backend
  // cannot tell the two apart: everything downstream (membership, credentials, votes) keys
  // off walletAddress regardless of where the signature came from.
  const signInWithoutWallet = useCallback(async () => {
    setIsSigning(true);
    setError(null);
    try {
      const account = getOrCreateLocalAccount();
      const { nonce } = await auth.nonce();
      const message = createSiweMessage({
        address: account.address,
        chainId: SIGN_IN_CHAIN_ID,
        domain: window.location.host,
        nonce,
        uri: window.location.origin,
        version: "1",
        statement: SIWE_STATEMENT,
      });
      const signature = await account.signMessage({ message });
      const verified = await auth.verify(message, signature);
      enter(verified.address, { method: "local", label: "" });
    } catch (cause) {
      setError(cause instanceof BackendError ? cause.message : copy.wallet.failed);
    } finally {
      setIsSigning(false);
    }
  }, [enter, copy]);

  const requestEmailCode = useCallback(
    async (email: string) => {
      setIsSigning(true);
      setError(null);
      try {
        await postJson("/api/auth/email/start", { email });
        return true;
      } catch (cause) {
        setError(cause instanceof BackendError ? cause.message : copy.auth.mailFailed);
        return false;
      } finally {
        setIsSigning(false);
      }
    },
    [copy],
  );

  const submitEmailCode = useCallback(
    async (email: string, code: string) => {
      setIsSigning(true);
      setError(null);
      try {
        const verified = await postJson<{ address: string }>("/api/auth/email/verify", { email, code });
        // The server set both cookies on that response. Mirror them into state.
        setSignedInAddress(verified.address);
        setWho(readWho() ?? { method: "email", label: email.trim().toLowerCase() });
        return true;
      } catch (cause) {
        setError(cause instanceof BackendError ? cause.message : copy.wallet.failed);
        return false;
      } finally {
        setIsSigning(false);
      }
    },
    [copy],
  );

  const signOut = useCallback(async () => {
    try {
      await auth.logout();
    } finally {
      setSignedInAddress(null);
      setWho(null);
      writeWho(null);
    }
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      address: signedInAddress,
      method: who?.method ?? null,
      label: who?.label || null,
      isSignedIn: signedInAddress !== null,
      isConnecting,
      isSigning,
      error,
      signIn,
      signInWithoutWallet,
      requestEmailCode,
      submitEmailCode,
      setError,
      signOut,
    }),
    [
      signedInAddress,
      who,
      isConnecting,
      isSigning,
      error,
      signIn,
      signInWithoutWallet,
      requestEmailCode,
      submitEmailCode,
      signOut,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

/** 0x1234…abcd, which is how a wallet address is read aloud. */
export function shortAddress(address: string): string {
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}
