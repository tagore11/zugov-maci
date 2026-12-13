import { cookies } from "next/headers";
import { copyFor, type Copy } from "../copy";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "./locale";

/**
 * The reader's language, on the server.
 *
 * English unless the reader has picked Turkish with the language switch, which
 * is remembered in a cookie. The browser's own language is deliberately not
 * consulted: the site opens the same way for everyone, and a shared link shows
 * the recipient what the sender saw.
 */
export async function getLocale(): Promise<Locale> {
  const chosen = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(chosen) ? chosen : DEFAULT_LOCALE;
}

export async function getCopy(): Promise<{ locale: Locale; copy: Copy }> {
  const locale = await getLocale();
  return { locale, copy: copyFor(locale) };
}
