import type { LanguagePack } from "./en";

/**
 * How Russian text is taken apart, and what the engine writes back in Russian
 * without a model. Same shape as the English and Turkish packs.
 */
export const ruLanguagePack: LanguagePack = {
  locale: "ru",

  foldDiacritics(value) {
    return value.replace(/ё/g, "е");
  },

  toLocaleLower(value) {
    return value.toLocaleLowerCase("ru");
  },

  // Russian nouns change their ending by case, so a label is matched on its
  // first letters and the last two are dropped. Crude, and enough for finding
  // the sentence that mentions an option.
  stemWords(label) {
    return label
      .toLocaleLowerCase("ru")
      .split(/\s+/)
      .filter((word) => word.length > 3)
      .map((word) => word.slice(0, Math.max(4, word.length - 2)));
  },

  splitSentences(text) {
    return text
      .split(/(?<=[.!?])\s+|\n+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
  },

  splitClauses(text) {
    return text
      .split(/[.!?;\n]|,| но | однако | зато | а | и /)
      .map((clause) => clause.trim())
      .filter(Boolean);
  },

  // Each negative phrase is checked against the positives for containment, as
  // in the English pack: "поддерживаю" must not sit inside a negative phrase.
  heuristicVocabulary: {
    positive: ["поддерживаю", "за то", "хорошая идея", "нужно сделать", "обязательно", "согласен"],
    negative: ["против", "не хочу", "плохая идея", "лишнее", "не нужно", "не стоит", "возражаю"],
    redline: ["никогда", "не могу принять", "неприемлемо", "уйду", "красная линия"],
  },

  questionTriggerVocabulary: {
    commitment: ["постро", "купи", "покуп", "аренд", "договор", "контракт", "подпис", "переезд", "инвест", "бюджет", "стоимост", "плат"],
    groups: ["сотрудник", "жител", "бизнес", "сосед", "участник", "гост", "семь", "дет", "волонт", "команд"],
    priorAttempt: ["в прошлом (году|раз)", "раньше", "ранее", "прежде", "не в первый раз", "уже пробовали"],
  },

  groundingCopy: {
    cruxAllCovered: "В обосновании что-то сказано о каждом варианте.",
    cruxNoneCovered: "В обосновании ничего не сказано ни об одном из вариантов.",
    cruxSomeMissing: (silentLabels) => `Некоторые варианты в обосновании не упоминаются: ${silentLabels.join(", ")}.`,
    cruxChoiceBetween: (labels) => `Выбор идёт между вариантами: ${labels.join(", ")}.`,
    producedByExtraction: "сам текст",
    producedByAuditIncomplete: (base, failures) => `${base} (вопросов без ответа: ${failures})`,
    heuristicSummary: (sentenceCount, optionCount) =>
      `Утверждений в тексте: ${sentenceCount}. Вариантов, между которыми нужно выбрать: ${optionCount}.`,
    heuristicAssumption: (claim) => `Должно быть верным следующее: "${claim}"`,
    heuristicNoBaseRate: "В предложении нет числовой основы. Точку сравнения нужно искать вне текста.",
    heuristicCounterargument: (sentence) => `Фраза, которую стоит проверить обратным прочтением: "${sentence}"`,
    heuristicNoCounterargument: "В тексте нет места для контраргумента.",
    heuristicNoReversibilityInfo: "Цена отмены решения в тексте не указана.",
    heuristicAffectedParty: (keyword) => `Затронута сторона, названная в тексте словом "${keyword}".`,
    heuristicNoPrecedent: "Прецедент в тексте не приведён.",
  },

  elicitCopy: {
    heuristicNoModelResponse: "heuristic (модель не ответила)",
    producedByLocalModel: (modelName) => `local:${modelName}`,
    producedByLocalModelPartial: (modelName, failures) => `local:${modelName} (не прочитано вариантов: ${failures})`,
  },

  stopwords: new Set(
    "и в во не что он на я с со как а то все она так его но да ты к у же вы за бы по только ее мне было вот от меня еще нет о из ему для при это или если".split(
      " ",
    ),
  ),
};
