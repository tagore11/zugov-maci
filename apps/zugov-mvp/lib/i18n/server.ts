import { cookies, headers } from "next/headers";
import { copyFor, type Copy } from "../copy";
import { LOCALE_COOKIE, isLocale, localeFromAcceptLanguage, type Locale } from "./locale";

/**
 * The reader's language, on the server.
 *
 * A choice made with the language switch is a cookie and wins. Without one the
 * browser's own Accept-Language decides, so a Turkish reader lands on Turkish
 * the first time without being asked.
 */
export async function getLocale(): Promise<Locale> {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(chosen)) return chosen;
  return localeFromAcceptLanguage((await headers()).get("accept-language"));
}

export async function getCopy(): Promise<{ locale: Locale; copy: Copy }> {
  const locale = await getLocale();
  return { locale, copy: copyFor(locale) };
}
