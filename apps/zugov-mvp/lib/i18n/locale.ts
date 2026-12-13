/**
 * The languages this app speaks.
 *
 * Kept free of any Next or React import so the core (mechanisms, receipts,
 * language detection) can use it without pulling in a framework.
 */

export type Locale = "en" | "tr" | "zh" | "ru";

/** In the order the language switch shows them. English is what the site opens in. */
export const LOCALES: readonly Locale[] = ["en", "tr", "zh", "ru"];

/** BCP 47 tags, for number formatting and the page's lang attribute. */
export const LOCALE_TAGS: Record<Locale, string> = { en: "en-US", tr: "tr-TR", zh: "zh-CN", ru: "ru-RU" };
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "zugov.lang";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * Which language a piece of text is written in.
 *
 * The Grounding Engine has to read a proposal in the language it was written
 * in, which is not always the language of the reader's interface. The script
 * settles Chinese and Russian outright. Turkish and English share an alphabet,
 * so they are told apart by letters that exist in Turkish and not in English,
 * and by a handful of words so common that a paragraph without any of them is
 * rare.
 */
export function detectTextLocale(text: string): Locale {
  const sample = text.slice(0, 4000).toLocaleLowerCase("tr");
  const letters = (sample.match(/\p{L}/gu) ?? []).length;
  if (letters === 0) return DEFAULT_LOCALE;

  const han = (sample.match(/\p{Script=Han}/gu) ?? []).length;
  if (han / letters > 0.3) return "zh";
  const cyrillic = (sample.match(/\p{Script=Cyrillic}/gu) ?? []).length;
  if (cyrillic / letters > 0.5) return "ru";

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
