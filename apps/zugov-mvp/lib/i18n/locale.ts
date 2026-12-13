/**
 * The two languages this app speaks.
 *
 * Kept free of any Next or React import so the core (mechanisms, receipts,
 * language detection) can use it without pulling in a framework.
 */

export type Locale = "tr" | "en";

export const LOCALES: readonly Locale[] = ["tr", "en"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "zugov.lang";

export function isLocale(value: unknown): value is Locale {
  return value === "tr" || value === "en";
}

/** Picks from an Accept-Language header. Anything that is not Turkish reads English. */
export function localeFromAcceptLanguage(header: string | null | undefined): Locale {
  if (!header) return DEFAULT_LOCALE;
  const first = header.split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("tr") ? "tr" : DEFAULT_LOCALE;
}

/**
 * Which language a piece of text is written in.
 *
 * The Grounding Engine has to read a proposal in the language it was written
 * in, which is not always the language of the reader's interface. Two signals,
 * both cheap: letters that exist in Turkish and not in English, and a handful
 * of words so common that a Turkish paragraph without any of them is rare.
 */
export function detectTextLocale(text: string): Locale {
  const sample = text.slice(0, 4000).toLocaleLowerCase("tr");
  const letters = (sample.match(/\p{L}/gu) ?? []).length;
  if (letters === 0) return DEFAULT_LOCALE;

  const turkishLetters = (sample.match(/[çğıöşü]/g) ?? []).length;
  const words = sample.match(/\p{L}+/gu) ?? [];
  const turkishWords = words.filter((word) => TURKISH_MARKERS.has(word)).length;
  const englishWords = words.filter((word) => ENGLISH_MARKERS.has(word)).length;

  if (turkishLetters / letters > 0.02) return "tr";
  return turkishWords > englishWords ? "tr" : "en";
}

const TURKISH_MARKERS = new Set(
  "ve bir bu için ile de da ama çok daha gibi olarak her ne var yok değil olan kadar sonra karar".split(" "),
);
const ENGLISH_MARKERS = new Set(
  "the and of to in is that for with this are be it as on not we will should".split(" "),
);
