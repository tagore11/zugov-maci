import type { Locale } from "../../i18n/locale";
import { enLanguagePack, type LanguagePack } from "./en";
import { trLanguagePack } from "./tr";
import { ruLanguagePack } from "./ru";
import { zhLanguagePack } from "./zh";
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
 *
 * English and Turkish each have prompts written in the language itself.
 * Russian and Chinese reuse the English instructions with the output language
 * swapped: the model is told in English to answer in Russian or in Chinese.
 * That is a shortcut. Instructions in the reader's own language tend to get
 * more natural answers from a small model, and writing them is the next step
 * for either language once someone can check the result natively. Labels the
 * model answers with stay the English ones in both cases.
 */
export type PromptPack = typeof enPrompts;

export interface Language {
  lang: LanguagePack;
  prompts: PromptPack;
}

function answeringIn(language: string): PromptPack {
  const swap = (prompt: string) => prompt.replaceAll("in English", `in ${language}`);
  return {
    ...enPrompts,
    summarySystemPrompt: (maxNotes) => swap(enPrompts.summarySystemPrompt(maxNotes)),
    auditQuestionSystemPrompt: (instruction, example) => swap(enPrompts.auditQuestionSystemPrompt(instruction, example)),
  };
}

const LANGUAGES: Record<Locale, Language> = {
  en: { lang: enLanguagePack, prompts: enPrompts },
  tr: { lang: trLanguagePack, prompts: trPrompts },
  ru: { lang: ruLanguagePack, prompts: answeringIn("Russian") },
  zh: { lang: zhLanguagePack, prompts: answeringIn("Simplified Chinese") },
};

export function languageFor(locale: Locale): Language {
  return LANGUAGES[locale];
}

export type { LanguagePack };
