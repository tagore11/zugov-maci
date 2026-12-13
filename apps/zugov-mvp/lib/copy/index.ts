import type { Locale } from "../i18n/locale";
import { en, type Copy } from "./en";
import { tr } from "./tr";
import { zh } from "./zh";
import { ru } from "./ru";

export type { Copy };

const COPY: Record<Locale, Copy> = { en, tr, zh, ru };

export function copyFor(locale: Locale): Copy {
  return COPY[locale];
}
