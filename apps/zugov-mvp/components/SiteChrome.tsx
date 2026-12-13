"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LOCALES, type Locale } from "@/lib/i18n/locale";
import { rememberLocale, useCopy, useLocale } from "@/lib/i18n/client";

const LANGUAGE_NAMES: Record<Locale, string> = { en: "English", tr: "Türkçe", zh: "中文", ru: "Русский" };

/**
 * The strip at the top of every page: where you are, and what language you are
 * reading in. Each language is named in itself, so a reader who landed in the
 * wrong one can still find their own.
 */
export function SiteHeader() {
  const copy = useCopy();
  const locale = useLocale();
  const router = useRouter();

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="tap font-mono text-[13px] font-medium tracking-[0.08em]">
          {copy.app.title}
        </Link>
        <nav aria-label={copy.app.language} className="flex flex-wrap items-center gap-x-4 gap-y-1">
          {LOCALES.map((option) => (
            <button
              key={option}
              type="button"
              lang={option}
              aria-current={option === locale ? "true" : undefined}
              onClick={() => {
                rememberLocale(option);
                router.refresh();
              }}
              className="tap text-[14px] underline-offset-4 hover:underline"
              style={{
                color: option === locale ? "var(--ink)" : "var(--ink-faint)",
                fontWeight: option === locale ? 600 : 400,
              }}
            >
              {LANGUAGE_NAMES[option]}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const copy = useCopy();
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-[13px] text-ink-faint">
        <span>{copy.app.tagline}</span>
        <a
          href="https://github.com/tagore11/zugov-maci"
          className="tap underline underline-offset-4 hover:text-ink"
          rel="noreferrer"
        >
          {copy.app.sourceCode}
        </a>
      </div>
    </footer>
  );
}
