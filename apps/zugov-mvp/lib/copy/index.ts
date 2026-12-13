import type { Locale } from "../i18n/locale";
import { en, type Copy } from "./en";
import { tr } from "./tr";

export type { Copy };

export function copyFor(locale: Locale): Copy {
  return locale === "tr" ? tr : en;
}
