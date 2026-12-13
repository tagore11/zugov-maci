import type { Locale } from "../../i18n/locale";
import type { MechanismId } from "../types";

/**
 * Everything a counting rule says to a person, in both languages.
 *
 * The mechanisms themselves stay arithmetic. English is the canonical form: a
 * receipt is always built in English, so its digest does not depend on which
 * language the person who downloaded it happened to be reading in. The other
 * languages are renderings for the screen.
 */

export interface MechanismText {
  /** Shown in the UI. Plain language, no theory words. */
  name: string;
  /** One sentence a non-expert can act on. */
  question: string;
  /** When a community would reach for this rule. */
  when: string;
}

const EN: Record<MechanismId, MechanismText> = {
  approval: {
    name: "Approval",
    question: "Which options can you accept?",
    when: "When more than one option can be accepted at the same time.",
  },
  ranked: {
    name: "Ranked",
    question: "Order the options from what you want most to what you want least.",
    when: "When there will be one winner and votes might split.",
  },
  pairwise: {
    name: "Head to head",
    question: "Order the options. Each one is then compared against every other, one pair at a time.",
    when: "When you want the option that beats each of the others in a direct comparison.",
  },
  borda: {
    name: "Points by rank",
    question: "Order the options. A higher place earns more points.",
    when: "When a broadly liked second choice should be able to beat a divisive first choice.",
  },
  score: {
    name: "Scoring",
    question: "Give each option a score from 0 to 10.",
    when: "When you want the average opinion of the room, with strength of feeling counted.",
  },
  quadratic: {
    name: "Weighted",
    question: "You have 100 credits. Spread them across the options you care about.",
    when: "When the matter is vital to some and trivial to others.",
  },
  correlation: {
    name: "Bridging",
    question: "You have 100 credits. People who always vote alike count for less together.",
    when: "When one bloc could outvote everyone else and you want support that crosses groups.",
  },
  consent: {
    name: "Consent",
    question: "Which options can you live with, and which do you object to?",
    when: "When you're looking for an outcome everyone can live with.",
  },
  allocate: {
    name: "Allocation",
    question: "How would you split the resource across the options?",
    when: "When you're splitting a budget or a resource.",
  },
};

const TR: Record<MechanismId, MechanismText> = {
  approval: {
    name: "Onay",
    question: "Hangi seçenekleri kabul edebilirsin?",
    when: "Birden fazla seçenek aynı anda kabul edilebiliyorsa.",
  },
  ranked: {
    name: "Sıralama",
    question: "Seçenekleri en çok istediğinden en aza doğru sırala.",
    when: "Tek bir kazanan çıkacaksa ve oylar bölünecekse.",
  },
  pairwise: {
    name: "İkili karşılaştırma",
    question: "Seçenekleri sırala. Sonra her seçenek diğerleriyle teker teker karşılaştırılır.",
    when: "Diğerlerinin her birini birebir karşılaştırmada geçen seçeneği arıyorsan.",
  },
  borda: {
    name: "Sıraya göre puan",
    question: "Seçenekleri sırala. Üst sıra daha çok puan kazandırır.",
    when: "Herkesin ikinci tercihi olan seçenek, odayı bölen birinciyi geçebilsin istiyorsan.",
  },
  score: {
    name: "Puanlama",
    question: "Her seçeneğe 0 ile 10 arasında puan ver.",
    when: "Odanın ortalama görüşünü, görüşün şiddetiyle birlikte görmek istiyorsan.",
  },
  quadratic: {
    name: "Ağırlık",
    question: "100 kredin var. Önemsediğin seçeneklere dağıt.",
    when: "Bazıları için hayati, bazıları için önemsiz bir konuysa.",
  },
  correlation: {
    name: "Köprü",
    question: "100 kredin var. Hep aynı yönde oy verenlerin toplam etkisi azalır.",
    when: "Tek bir blok herkesi oylayıp geçebiliyorsa ve farklı kesimlerden gelen desteği arıyorsan.",
  },
  consent: {
    name: "Rıza",
    question: "Hangi seçeneklerle yaşayabilirsin, hangisine itirazın var?",
    when: "Herkesin birlikte yaşayabileceği bir sonuç arıyorsan.",
  },
  allocate: {
    name: "Paylaştırma",
    question: "Kaynağı seçenekler arasında nasıl bölerdin?",
    when: "Bir bütçe ya da kaynağı bölüşeceksen.",
  },
};


const RU: Record<MechanismId, MechanismText> = {
  approval: {
    name: "Одобрение",
    question: "Какие варианты вы готовы принять?",
    when: "Когда можно принять сразу несколько вариантов.",
  },
  ranked: {
    name: "Ранжирование",
    question: "Расставьте варианты от самого желанного к наименее желанному.",
    when: "Когда победитель один, а голоса могут разделиться.",
  },
  pairwise: {
    name: "Попарное сравнение",
    question: "Расставьте варианты по порядку. Затем каждый сравнивается с каждым, пара за парой.",
    when: "Когда нужен вариант, который в прямом сравнении побеждает каждый из остальных.",
  },
  borda: {
    name: "Баллы за место",
    question: "Расставьте варианты по порядку. Чем выше место, тем больше баллов.",
    when: "Когда второй выбор большинства должен иметь шанс обойти первый выбор, который раскалывает участников.",
  },
  score: {
    name: "Оценки",
    question: "Поставьте каждому варианту оценку от 0 до 10.",
    when: "Когда нужно среднее мнение участников с учётом силы предпочтений.",
  },
  quadratic: {
    name: "Вес",
    question: "У вас 100 кредитов. Распределите их между вариантами, которые вам важны.",
    when: "Когда для одних вопрос жизненно важен, а для других почти безразличен.",
  },
  correlation: {
    name: "Мост",
    question: "У вас 100 кредитов. Те, кто всегда голосует одинаково, вместе весят меньше.",
    when: "Когда один блок может перевесить всех остальных, а вам нужна поддержка из разных групп.",
  },
  consent: {
    name: "Согласие",
    question: "С какими вариантами вы можете жить, а против каких возражаете?",
    when: "Когда вы ищете исход, с которым смогут жить все.",
  },
  allocate: {
    name: "Распределение",
    question: "Как бы вы разделили ресурс между вариантами?",
    when: "Когда делится бюджет или другой ресурс.",
  },
};

const ZH: Record<MechanismId, MechanismText> = {
  approval: {
    name: "认可",
    question: "哪些选项你可以接受？",
    when: "可以同时接受多个选项时。",
  },
  ranked: {
    name: "排序",
    question: "把选项从最想要到最不想要依次排列。",
    when: "只产生一个赢家，而选票可能分散时。",
  },
  pairwise: {
    name: "两两对比",
    question: "给选项排序。之后每个选项会与其他选项逐一对比。",
    when: "想找出在一对一比较中胜过其他每个选项的那一个时。",
  },
  borda: {
    name: "名次计分",
    question: "给选项排序。名次越靠前，得分越高。",
    when: "希望大家都能接受的第二选择有机会胜过让人分裂的第一选择时。",
  },
  score: {
    name: "打分",
    question: "给每个选项打 0 到 10 分。",
    when: "想看到大家的平均意见，并把偏好的强弱也算进去时。",
  },
  quadratic: {
    name: "加权",
    question: "你有 100 个额度，把它们分配给你在意的选项。",
    when: "对一些人至关重要、对另一些人无关紧要的事情。",
  },
  correlation: {
    name: "搭桥",
    question: "你有 100 个额度。总是一起投票的人，合起来的分量会减少。",
    when: "一个集团可能压过其他所有人，而你想要来自不同群体的支持时。",
  },
  consent: {
    name: "同意",
    question: "哪些选项你可以接受，哪些你要反对？",
    when: "想找到一个所有人都能接受的结果时。",
  },
  allocate: {
    name: "分配",
    question: "你会如何在各选项之间分配这份资源？",
    when: "分配预算或资源时。",
  },
};

const TEXT: Record<Locale, Record<MechanismId, MechanismText>> = { en: EN, tr: TR, zh: ZH, ru: RU };

export function mechanismText(id: MechanismId, locale: Locale = "en"): MechanismText {
  return TEXT[locale][id];
}

/** Units arrive from a tally in English. This is how they read in the other languages. */
const UNITS_RU: Record<string, string> = {
  approvals: "одобр.",
  votes: "голос.",
  "pairs won": "выигранных пар",
  points: "балл.",
  "average score": "средняя оценка",
  "weighted votes": "взвешенных голосов",
  consent: "согласие",
  "matched share": "согласованная доля",
};

const UNITS_ZH: Record<string, string> = {
  approvals: "票认可",
  votes: "票",
  "pairs won": "场对比获胜",
  points: "分",
  "average score": "平均分",
  "weighted votes": "加权票",
  consent: "同意",
  "matched share": "匹配份额",
};

const UNITS_TR: Record<string, string> = {
  approvals: "onay",
  votes: "oy",
  "pairs won": "kazanılan karşılaştırma",
  points: "puan",
  "average score": "ortalama puan",
  "weighted votes": "ağırlıklı oy",
  consent: "rıza",
  "matched share": "eşleşen pay",
};

export function unitText(unit: string, locale: Locale = "en"): string {
  if (locale === "en") return unit;
  const table = locale === "tr" ? UNITS_TR : locale === "ru" ? UNITS_RU : UNITS_ZH;
  return table[unit] ?? unit;
}

/**
 * Sentences the rules write. Each takes its parts and returns the whole
 * sentence, so word order belongs to the language and no caller glues
 * fragments together.
 */
export interface MechanismLines {
  approvalNone: string;
  approvalList(labels: string): string;
  approvalEqual: string;
  rankedNone: string;
  rankedOrder(named: string): string;
  rankedTransfer: string;
  rankedNoVotes: string;
  rankedMajority(label: string, remaining: number): string;
  rankedEliminated(label: string): string;
  pairwiseOrder(named: string): string;
  pairwiseHow: string;
  pairwiseBeatsAll(label: string): string;
  pairwiseCycle: string;
  bordaOrder(named: string): string;
  bordaHow(top: number): string;
  scoreLine(label: string, score: number): string;
  scoreHow: string;
  scoreNone: string;
  quadraticNone: string;
  quadraticLine(label: string, credits: number, inSupport: boolean, votes: string): string;
  quadraticHow: string;
  correlationHow: string;
  correlationDiscount(share: number): string;
  correlationNoDiscount: string;
  consentTolerable(labels: string): string;
  consentObjections(labels: string): string;
  consentRecorded: string;
  consentNone: string;
  consentSplit: string;
  allocateNone: string;
  allocateLine(label: string, percent: number): string;
  allocateHow: string;
  allocateNote: string;
}

const LINES_EN: MechanismLines = {
  approvalNone: "You approve of no option. Your vote does not enter the tally.",
  approvalList: (labels) => `What you approve: ${labels}.`,
  approvalEqual: "There is no ranking among what you approve, all of it counts equally.",
  rankedNone: "No option made it into your order.",
  rankedOrder: (named) => `Your order: ${named}`,
  rankedTransfer: "If your first choice is eliminated, your vote moves to your next one. It is never wasted.",
  rankedNoVotes: "No valid votes remain.",
  rankedMajority: (label, remaining) => `${label} reached an absolute majority among ${remaining} remaining options.`,
  rankedEliminated: (label) => `${label} was eliminated, its votes moved to the next preference.`,
  pairwiseOrder: (named) => `Your order: ${named}`,
  pairwiseHow: "Every option is compared against every other. In each pair your vote goes to the one you placed higher.",
  pairwiseBeatsAll: (label) => `${label} beats every other option in a direct comparison.`,
  pairwiseCycle: "No option beats all the others. The preferences form a cycle, so the pairs won are compared instead.",
  bordaOrder: (named) => `Your order: ${named}`,
  bordaHow: (top) => `Your first place gives ${top} points, each place below it one point less.`,
  scoreLine: (label, score) => `${label}: ${score} out of 10`,
  scoreHow: "The result is the average score across everyone who voted.",
  scoreNone: "You scored every option in the middle. Your vote moves no option up or down.",
  quadraticNone: "You put no credits behind any option.",
  quadraticLine: (label, credits, inSupport, votes) =>
    `${label}: ${credits} credits ${inSupport ? "in support" : "in objection"} -> ${votes} votes`,
  quadraticHow: "Doubling your credits only raises your votes by a factor of 1.41. Intense preference is expensive.",
  correlationHow:
    "Your credits turn into votes as in the weighted rule. Then the more closely your ballot matches other people's ballots, the less each of those matching ballots counts.",
  correlationDiscount: (share) =>
    `Ballots that moved together were counted at ${share}% of their plain weight on average.`,
  correlationNoDiscount: "No two ballots moved together closely enough to be discounted.",
  consentTolerable: (labels) => `What you can live with: ${labels}.`,
  consentObjections: (labels) => `What you object to: ${labels}.`,
  consentRecorded: "Your objection does not cancel the result on its own, but it is recorded and stays visible.",
  consentNone: "You made no statement about any option.",
  consentSplit: "Consent was split evenly, no single option stood out.",
  allocateNone: "You gave no share to any option.",
  allocateLine: (label, percent) => `${label}: ${percent}%`,
  allocateHow: "Many people giving a little to one option outweighs one person giving a lot.",
  allocateNote: "The result is a proposed split, not a single winner.",
};

const LINES_TR: MechanismLines = {
  approvalNone: "Hiçbir seçeneği onaylamıyorsun. Oyun sayıma girmez.",
  approvalList: (labels) => `Onayladıkların: ${labels}.`,
  approvalEqual: "Onayladıkların arasında sıralama yok, hepsi eşit sayılır.",
  rankedNone: "Sıralamana hiçbir seçenek girmedi.",
  rankedOrder: (named) => `Sıran: ${named}`,
  rankedTransfer: "İlk tercihin elenirse oyun sıradaki seçeneğine geçer, boşa gitmez.",
  rankedNoVotes: "Hiçbir geçerli oy kalmadı.",
  rankedMajority: (label, remaining) => `${label} ${remaining} seçenek arasında salt çoğunluğa ulaştı.`,
  rankedEliminated: (label) => `${label} elendi, oyları sonraki tercihlere aktarıldı.`,
  pairwiseOrder: (named) => `Sıran: ${named}`,
  pairwiseHow: "Her seçenek diğerleriyle teker teker karşılaştırılır. Her çiftte oyun, daha üste koyduğuna gider.",
  pairwiseBeatsAll: (label) => `${label} birebir karşılaştırmada diğer bütün seçenekleri geçiyor.`,
  pairwiseCycle:
    "Diğerlerinin hepsini geçen bir seçenek yok. Tercihler bir döngü oluşturuyor, bu yüzden kazanılan karşılaştırma sayısına bakıldı.",
  bordaOrder: (named) => `Sıran: ${named}`,
  bordaHow: (top) => `Birinci sıran ${top} puan verir, alttaki her sıra bir puan daha az.`,
  scoreLine: (label, score) => `${label}: 10 üzerinden ${score}`,
  scoreHow: "Sonuç, oy veren herkesin puanlarının ortalamasıdır.",
  scoreNone: "Bütün seçeneklere orta puan verdin. Oyun hiçbir seçeneği yukarı ya da aşağı çekmiyor.",
  quadraticNone: "Kredilerini hiçbir seçeneğe yüklemedin.",
  quadraticLine: (label, credits, inSupport, votes) =>
    `${label}: ${credits} kredi ${inSupport ? "destek" : "itiraz"} -> ${votes.replace(".", ",")} oy`,
  quadraticHow: "Kredi ikiye katlandığında oy sadece 1,41 katına çıkar. Şiddetli tercih pahalıdır.",
  correlationHow:
    "Kredilerin ağırlık kuralındaki gibi oya çevrilir. Sonra pusulan başkalarının pusulasına ne kadar benziyorsa, birbirine benzeyen bu pusulaların her biri o kadar az sayılır.",
  correlationDiscount: (share) =>
    `Birlikte hareket eden pusulalar ortalamada düz ağırlıklarının yüzde ${share} kadarıyla sayıldı.`,
  correlationNoDiscount: "Hiçbir iki pusula indirim uygulanacak kadar birlikte hareket etmedi.",
  consentTolerable: (labels) => `Yaşayabileceklerin: ${labels}.`,
  consentObjections: (labels) => `İtiraz ettiklerin: ${labels}.`,
  consentRecorded: "İtirazın sonucu tek başına iptal etmez ama kayda geçer ve görünür kalır.",
  consentNone: "Hiçbir seçenek hakkında beyanın yok.",
  consentSplit: "Rıza eşit dağıldı, tek bir seçenek öne çıkmadı.",
  allocateNone: "Payını hiçbir seçeneğe ayırmadın.",
  allocateLine: (label, percent) => `${label}: %${percent}`,
  allocateHow: "Bir seçeneğe çok kişinin az vermesi, tek kişinin çok vermesinden daha ağır basar.",
  allocateNote: "Sonuç bir bölüşüm önerisidir.",
};


const LINES_RU: MechanismLines = {
  approvalNone: "Вы не одобряете ни один вариант. Ваш голос не входит в подсчёт.",
  approvalList: (labels) => `Вы одобряете: ${labels}.`,
  approvalEqual: "Между одобренными вариантами нет порядка, все они считаются одинаково.",
  rankedNone: "В ваш порядок не попал ни один вариант.",
  rankedOrder: (named) => `Ваш порядок: ${named}`,
  rankedTransfer: "Если ваш первый выбор выбывает, голос переходит к следующему. Он не пропадает.",
  rankedNoVotes: "Действительных голосов не осталось.",
  rankedMajority: (label, remaining) =>
    `Вариант «${label}» набрал абсолютное большинство. Оставалось вариантов: ${remaining}.`,
  rankedEliminated: (label) => `Вариант «${label}» выбыл, его голоса перешли к следующим предпочтениям.`,
  pairwiseOrder: (named) => `Ваш порядок: ${named}`,
  pairwiseHow: "Каждый вариант сравнивается с каждым. В каждой паре ваш голос получает тот, кого вы поставили выше.",
  pairwiseBeatsAll: (label) => `Вариант «${label}» побеждает все остальные в прямом сравнении.`,
  pairwiseCycle:
    "Ни один вариант не побеждает все остальные. Предпочтения образуют круг, поэтому сравнивается число выигранных пар.",
  bordaOrder: (named) => `Ваш порядок: ${named}`,
  bordaHow: (top) => `Баллов за первое место: ${top}. Каждое место ниже даёт на один балл меньше.`,
  scoreLine: (label, score) => `${label}: ${score} из 10`,
  scoreHow: "Результат равен средней оценке всех проголосовавших.",
  scoreNone: "Вы поставили всем вариантам среднюю оценку. Ваш голос не сдвигает ни один вариант.",
  quadraticNone: "Вы не вложили кредиты ни в один вариант.",
  quadraticLine: (label, credits, inSupport, votes) =>
    `${label}: кредитов ${credits}, ${inSupport ? "в поддержку" : "против"} -> голосов ${votes.replace(".", ",")}`,
  quadraticHow: "Вдвое больше кредитов дают только в 1,41 раза больше голосов. Сильное предпочтение стоит дорого.",
  correlationHow:
    "Кредиты превращаются в голоса так же, как в правиле «Вес». Затем чем больше ваш бюллетень похож на чужие, тем меньше весит каждый из этих похожих бюллетеней.",
  correlationDiscount: (share) =>
    `Бюллетени, которые двигались вместе, в среднем учтены на ${share}% от обычного веса.`,
  correlationNoDiscount: "Никакие два бюллетеня не совпали настолько, чтобы их вес уменьшился.",
  consentTolerable: (labels) => `Вы можете жить с вариантами: ${labels}.`,
  consentObjections: (labels) => `Вы возражаете против: ${labels}.`,
  consentRecorded: "Ваше возражение само по себе не отменяет результат, но оно записано и остаётся видимым.",
  consentNone: "Вы не высказались ни по одному варианту.",
  consentSplit: "Согласие разделилось поровну, ни один вариант не выделился.",
  allocateNone: "Вы не отдали долю ни одному варианту.",
  allocateLine: (label, percent) => `${label}: ${percent}%`,
  allocateHow: "Когда многие дают понемногу одному варианту, это весит больше, чем когда один даёт много.",
  allocateNote: "Результат представляет собой предлагаемое распределение, а не одного победителя.",
};

const LINES_ZH: MechanismLines = {
  approvalNone: "你没有认可任何选项，你的投票不进入计票。",
  approvalList: (labels) => `你认可的选项：${labels}。`,
  approvalEqual: "你认可的选项之间不分先后，全部同等计算。",
  rankedNone: "没有任何选项进入你的排序。",
  rankedOrder: (named) => `你的排序：${named}`,
  rankedTransfer: "如果你的第一选择被淘汰，你的票会转给下一个选择，不会浪费。",
  rankedNoVotes: "已没有有效选票。",
  rankedMajority: (label, remaining) => `“${label}”在剩余的 ${remaining} 个选项中获得了绝对多数。`,
  rankedEliminated: (label) => `“${label}”被淘汰，它的选票转给了下一顺位的选择。`,
  pairwiseOrder: (named) => `你的排序：${named}`,
  pairwiseHow: "每个选项都会与其他选项逐一对比。在每一对中，你的票投给你排得更靠前的那个。",
  pairwiseBeatsAll: (label) => `“${label}”在一对一比较中胜过其他所有选项。`,
  pairwiseCycle: "没有哪个选项能胜过其他所有选项。偏好形成了循环，因此改为比较各选项赢得的对比场数。",
  bordaOrder: (named) => `你的排序：${named}`,
  bordaHow: (top) => `第一名得 ${top} 分，往下每一名少一分。`,
  scoreLine: (label, score) => `${label}：${score} 分（满分 10 分）`,
  scoreHow: "结果是所有投票者打分的平均值。",
  scoreNone: "你给所有选项都打了中间分，你的投票不会让任何选项上升或下降。",
  quadraticNone: "你没有把额度投给任何选项。",
  quadraticLine: (label, credits, inSupport, votes) =>
    `${label}：${credits} 个额度，${inSupport ? "支持" : "反对"} -> ${votes} 票`,
  quadraticHow: "额度翻倍，票数只增加到 1.41 倍。强烈的偏好代价更高。",
  correlationHow: "额度先按“加权”规则换算成票数。然后，你的选票与别人的选票越相似，这些相似选票中每一张的分量就越小。",
  correlationDiscount: (share) => `一起行动的选票平均按原有分量的 ${share}% 计算。`,
  correlationNoDiscount: "没有任何两张选票相似到需要减少分量。",
  consentTolerable: (labels) => `你可以接受的选项：${labels}。`,
  consentObjections: (labels) => `你反对的选项：${labels}。`,
  consentRecorded: "你的反对本身不会让结果作废，但它会被记录下来并一直可见。",
  consentNone: "你没有对任何选项表态。",
  consentSplit: "同意的人数持平，没有哪个选项胜出。",
  allocateNone: "你没有给任何选项分配份额。",
  allocateLine: (label, percent) => `${label}：${percent}%`,
  allocateHow: "许多人各给一点，比一个人给很多分量更重。",
  allocateNote: "结果是一份分配方案，并不产生单一的赢家。",
};

const LINES: Record<Locale, MechanismLines> = { en: LINES_EN, tr: LINES_TR, zh: LINES_ZH, ru: LINES_RU };

export function mechanismLines(locale: Locale = "en"): MechanismLines {
  return LINES[locale];
}
