import type { Locale } from "../../i18n/locale";
import type { MechanismId } from "../types";

/**
 * Everything a counting rule says to a person, in both languages.
 *
 * The mechanisms themselves stay arithmetic. English is the canonical form: a
 * receipt is always built in English, so its digest does not depend on which
 * language the person who downloaded it happened to be reading in. Turkish is a
 * rendering for the screen.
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

export function mechanismText(id: MechanismId, locale: Locale = "en"): MechanismText {
  return (locale === "tr" ? TR : EN)[id];
}

/** Units arrive from a tally in English. This is how they read on a Turkish screen. */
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
  return locale === "tr" ? (UNITS_TR[unit] ?? unit) : unit;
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

export function mechanismLines(locale: Locale = "en"): MechanismLines {
  return locale === "tr" ? LINES_TR : LINES_EN;
}
