"use client";

import { createContext, useContext, type ReactNode } from "react";
import { copyFor, type Copy } from "../copy";
import { LOCALE_COOKIE, type Locale } from "./locale";

const LocaleContext = createContext<Locale>("en");

/** Mounted once in the root layout with the locale the server resolved. */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function useCopy(): Copy {
  return copyFor(useContext(LocaleContext));
}

/** Remembers the choice for a year. The caller refreshes the route afterwards. */
export function rememberLocale(locale: Locale): void {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}
