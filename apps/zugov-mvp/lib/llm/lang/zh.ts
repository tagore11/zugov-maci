import type { LanguagePack } from "./en";

/**
 * How Chinese text is taken apart, and what the engine writes back in Chinese
 * without a model. Same shape as the other packs, with one real difference:
 * Chinese has no spaces between words, so nothing here can split on them.
 */
export const zhLanguagePack: LanguagePack = {
  locale: "zh",

  foldDiacritics(value) {
    return value;
  },

  toLocaleLower(value) {
    return value.toLowerCase();
  },

  // A label is searched for as written. There is no word boundary to stem at,
  // and a label of two characters is already a whole word. Pieces separated by
  // a space or punctuation are searched for separately.
  stemWords(label) {
    return label
      .toLowerCase()
      .split(/[\s,，、/]+/)
      .map((piece) => piece.trim())
      .filter((piece) => piece.length >= 2);
  },

  splitSentences(text) {
    return text
      .split(/(?<=[。！？!?])|\n+/)
      .map((sentence) => sentence.trim())
      .filter(Boolean);
  },

  splitClauses(text) {
    return text
      .split(/[。！？!?；;，,\n]|但是|可是|不过|而且/)
      .map((clause) => clause.trim())
      .filter(Boolean);
  },

  // No positive phrase is a substring of a negative one. "同意" is left out of
  // the positives because it sits inside "不同意".
  heuristicVocabulary: {
    positive: ["支持", "赞成", "很好", "必须做", "好主意"],
    negative: ["反对", "不同意", "不要", "没必要", "不好", "不应该", "坏主意"],
    redline: ["绝不", "无法接受", "不能接受", "底线", "退出"],
  },

  questionTriggerVocabulary: {
    commitment: ["建", "购买", "买", "租", "合同", "协议", "签", "搬", "投资", "预算", "成本", "费用"],
    groups: ["员工", "居民", "商家", "邻居", "成员", "客人", "家庭", "孩子", "志愿者", "团队"],
    priorAttempt: ["去年", "上次", "以前", "之前", "此前", "不是第一次", "试过"],
  },

  groundingCopy: {
    cruxAllCovered: "理由说明对每个选项都有所提及。",
    cruxNoneCovered: "理由说明没有提到任何一个选项。",
    cruxSomeMissing: (silentLabels) => `理由说明中完全没有提到这些选项：${silentLabels.join("、")}。`,
    cruxChoiceBetween: (labels) => `需要在这些选项之间做出选择：${labels.join("、")}。`,
    producedByExtraction: "原文本身",
    producedByAuditIncomplete: (base, failures) => `${base}（${failures} 个问题没有得到回答）`,
    heuristicSummary: (sentenceCount, optionCount) => `原文包含 ${sentenceCount} 个陈述，要求在 ${optionCount} 个选项中做出决定。`,
    heuristicAssumption: (claim) => `下面这句话必须成立：“${claim}”`,
    heuristicNoBaseRate: "提案中没有数字依据，比较的基准需要从原文之外寻找。",
    heuristicCounterargument: (sentence) => `值得从反面检验的句子：“${sentence}”`,
    heuristicNoCounterargument: "原文没有给反对意见留出位置。",
    heuristicNoReversibilityInfo: "原文没有说明撤回这项决定的代价。",
    heuristicAffectedParty: (keyword) => `原文中称为“${keyword}”的一方会受到影响。`,
    heuristicNoPrecedent: "原文没有举出先例。",
  },

  elicitCopy: {
    heuristicNoModelResponse: "heuristic (模型没有响应)",
    producedByLocalModel: (modelName) => `local:${modelName}`,
    producedByLocalModelPartial: (modelName, failures) => `local:${modelName} (${failures} 个选项未能读取)`,
  },

  stopwords: new Set("的 了 和 是 在 我 有 就 不 人 都 一 上 也 很 到 说 要 去 你 会 着 这 那 我们 他们 以及 或者 如果 因为 所以".split(" ")),
};
