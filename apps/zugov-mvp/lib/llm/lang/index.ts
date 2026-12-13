import type { Locale } from "../../i18n/locale";
import { enLanguagePack, type LanguagePack } from "./en";
import { trLanguagePack } from "./tr";
import * as enPrompts from "./en-prompts";
import * as trPrompts from "./tr-prompts";

/**
 * One language, both halves: how its text is taken apart (LanguagePack) and
 * what the model is told in it (the prompts module).
 *
 * Which language applies is decided per text, not per deployment. A proposal is
 * read in the language it was written in, whatever language the reader's
 * interface is set to, because a Turkish stem list finds nothing in an English
 * paragraph and the other way round.
 */
export type PromptPack = typeof enPrompts;

export interface Language {
  lang: LanguagePack;
  prompts: PromptPack;
}

const LANGUAGES: Record<Locale, Language> = {
  en: { lang: enLanguagePack, prompts: enPrompts },
  tr: { lang: trLanguagePack, prompts: trPrompts },
};

export function languageFor(locale: Locale): Language {
  return LANGUAGES[locale];
}

export type { LanguagePack };
