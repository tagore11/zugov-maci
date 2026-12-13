import { describe, expect, it } from "vitest";
import { DEFAULT_LOCALE, LOCALES, detectTextLocale } from "../lib/i18n/locale";
import { copyFor } from "../lib/copy";
import { toParts, toPassages, PART_TARGET_CHARS } from "../lib/llm/passages";
import { extractPoints, verifyNotes, wordWeights } from "../lib/llm/summary-core";
import { heuristicStances } from "../lib/llm/elicit";
import { groundProposal, questionsFor } from "../lib/llm/grounding";
import { languageFor } from "../lib/llm/lang";

const TURKISH = [
  "Ortak atölyenin çatısı bu kış iki kez su aldı ve elektrik panosu zarar gördü.",
  "Onarım için üç teklif alındı. En düşük teklif 180.000 TL, en yükseği 260.000 TL tutuyor.",
  "Yönetim kurulu işin 15 Mart tarihine kadar bitirilmesini şart koşuyor.",
  "Ödeme iki taksitte yapılacak ve ikinci taksit iş teslim edildikten sonra ödenecek.",
].join(" ");

const ENGLISH = [
  "The shared workshop roof leaked twice this winter and the electrical panel was damaged.",
  "Three quotes were collected for the repair. The lowest is 180,000 TL and the highest is 260,000 TL.",
  "The board requires the work to be finished by 15 March.",
  "Payment is made in two instalments and the second is paid after handover.",
].join(" ");

describe("language detection", () => {
  it("tells Turkish from English", () => {
    expect(detectTextLocale(TURKISH)).toBe("tr");
    expect(detectTextLocale(ENGLISH)).toBe("en");
    // No accented letters at all, still Turkish.
    expect(detectTextLocale("Bu karar bir yil icin gecerli olacak ve her uye icin baglayici")).toBe("tr");
  });

  it("opens in English unless the reader chose otherwise", () => {
    expect(DEFAULT_LOCALE).toBe("en");
  });

  it("has every interface string in both languages", () => {
    const shape = (value: unknown): unknown =>
      Array.isArray(value)
        ? value.map(shape)
        : value && typeof value === "object"
          ? Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, shape(inner)]))
          : typeof value;
    for (const locale of LOCALES) {
      expect(shape(copyFor(locale)), locale).toEqual(shape(copyFor("en")));
    }
  });

  it("tells Russian and Chinese by their script", () => {
    expect(detectTextLocale("Крыша общей мастерской этой зимой дважды протекла.")).toBe("ru");
    expect(detectTextLocale("公共工坊的屋顶今年冬天漏了两次水。")).toBe("zh");
  });

  it("asks the model to answer in the reader's language", () => {
    expect(languageFor("ru").prompts.summarySystemPrompt(3)).toContain("in Russian");
    expect(languageFor("zh").prompts.summarySystemPrompt(3)).toContain("in Simplified Chinese");
    expect(languageFor("ru").prompts.auditQuestionSystemPrompt("q", ["e"])).toContain("Write in Russian");
    expect(languageFor("en").prompts.summarySystemPrompt(3)).toContain("in English");
  });
});

describe("passages", () => {
  it("numbers passages from one and keeps every word", () => {
    const text = Array.from({ length: 12 }, (_, i) => `Paragraph ${i + 1}. ${ENGLISH}`).join("\n\n");
    const passages = toPassages(text);
    expect(passages.map((p) => p.n)).toEqual(passages.map((_, i) => i + 1));
    const words = (value: string) => value.split(/\s+/).filter(Boolean).length;
    expect(passages.reduce((acc, p) => acc + words(p.text), 0)).toBe(words(text));
  });

  it("joins a bare heading onto the paragraph under it", () => {
    const passages = toPassages(`Budget\n\n${ENGLISH}`);
    expect(passages).toHaveLength(1);
    expect(passages[0].text.startsWith("Budget")).toBe(true);
  });

  it("groups passages into parts no larger than one model call can hold", () => {
    const text = Array.from({ length: 30 }, () => ENGLISH).join("\n\n");
    const parts = toParts(toPassages(text));
    expect(parts.length).toBeGreaterThan(1);
    for (const part of parts) {
      const size = part.reduce((acc, p) => acc + p.text.length, 0);
      expect(size).toBeLessThanOrEqual(PART_TARGET_CHARS + 1000);
    }
    expect(parts.flat().map((p) => p.n)).toEqual(toPassages(text).map((p) => p.n));
  });
});

describe("a summary line has to be in the text", () => {
  const part = toPassages(`${TURKISH}\n\n${ENGLISH}`);

  it("keeps a note whose quote is in the passage and shows the author's sentence", () => {
    const { points, dropped } = verifyNotes(
      { notes: [{ text: "The board wants the repair finished by 15 March.", source: 1, quote: "15 Mart tarihine kadar bitirilmesini" }] },
      part,
    );
    expect(dropped).toBe(0);
    expect(points).toHaveLength(1);
    expect(points[0].passage).toBe(1);
    expect(points[0].evidence).toBe("Yönetim kurulu işin 15 Mart tarihine kadar bitirilmesini şart koşuyor.");
  });

  it("drops a note whose quote the model made up", () => {
    const { points, dropped } = verifyNotes(
      { notes: [{ text: "The contractor offers a five year guarantee on the roof.", source: 1, quote: "beş yıl garanti verilecek ve bakım dahil" }] },
      part,
    );
    expect(points).toHaveLength(0);
    expect(dropped).toBe(1);
  });

  it("drops a note that carries a number the text does not have", () => {
    const { points, dropped } = verifyNotes(
      { notes: [{ text: "The lowest quote for the repair is 150.000 TL in total.", source: 1, quote: "Onarım için üç teklif alındı" }] },
      part,
    );
    expect(points).toHaveLength(0);
    expect(dropped).toBe(1);
  });

  it("moves a citation to the passage the words are really in", () => {
    const two = [
      { n: 4, text: TURKISH },
      { n: 5, text: ENGLISH },
    ];
    const { points } = verifyNotes(
      { notes: [{ text: "Payment is split in two and the second part follows handover.", source: 4, quote: "the second is paid after handover" }] },
      two,
    );
    expect(points[0].passage).toBe(5);
  });

  it("accepts a quote with one word off and still shows the real sentence", () => {
    const { points } = verifyNotes(
      { notes: [{ text: "Ödeme iki taksitte yapılacak ve ikincisi teslimden sonra ödenecek.", source: 1, quote: "ikinci taksit iş teslim edildikten sonra verilecek" }] },
      part,
    );
    expect(points).toHaveLength(1);
    expect(points[0].evidence).toContain("ikinci taksit iş teslim edildikten sonra ödenecek");
  });

  it("survives anything a model might send back", () => {
    for (const junk of [null, "text", 7, {}, { notes: "no" }, { notes: [null, 3, { text: 5 }] }, { points: [{}] }]) {
      expect(verifyNotes(junk, part).points).toEqual([]);
    }
  });

  it("matches a Chinese quote character by character", () => {
    const passages = [{ n: 1, text: "公共工坊的屋顶今年冬天漏了两次水。维修最低报价为180000里拉，董事会要求在3月15日前完工。" }];
    const kept = verifyNotes(
      { notes: [{ text: "董事会要求维修工程在3月15日之前完成。", source: 1, quote: "董事会要求在3月15日前完工" }] },
      passages,
    );
    expect(kept.points).toHaveLength(1);
    expect(kept.points[0].evidence).toContain("董事会要求在3月15日前完工");

    const invented = verifyNotes(
      { notes: [{ text: "承包商承诺提供二十年的免费保修服务。", source: 1, quote: "承包商承诺二十年免费保修" }] },
      passages,
    );
    expect(invented.points).toHaveLength(0);
    expect(invented.dropped).toBe(1);
  });

  it("finds a Russian option in a Russian rationale whatever case it is in", async () => {
    const report = await groundProposal(
      {
        decisionId: "k2",
        title: "Куда направить бюджет?",
        body: "Крышу мастерской нужно починить этой зимой. О втором варианте ничего не написано.",
        options: [
          { id: "s1", label: "Мастерская" },
          { id: "s2", label: "Кухня" },
        ],
      },
      "ru",
    );
    expect(report.tradeoffs.s1).toContain("мастерской");
    expect(report.crux).toContain("Кухня");
  });

  it("keeps Turkish dotted and dotless i apart when matching", () => {
    const passages = [{ n: 1, text: "ISITMA sistemi kışın açık tutulacak ve masrafı üyeler arasında eşit bölünecek." }];
    const hit = verifyNotes({ notes: [{ text: "Isıtma kışın açık kalacak ve masraf eşit bölünecek.", source: 1, quote: "ısıtma sistemi kışın açık tutulacak" }] }, passages);
    expect(hit.points).toHaveLength(1);
  });
});

describe("the no-model tier", () => {
  it("returns the author's own sentences, in reading order", () => {
    const passages = toPassages(Array.from({ length: 4 }, () => TURKISH).join("\n\n"));
    const points = extractPoints(passages, wordWeights(passages), 2);
    expect(points).toHaveLength(2);
    for (const point of points) {
      expect(point.evidence).toBe(point.text);
      expect(passages.find((p) => p.n === point.passage)?.text).toContain(point.text);
    }
    expect(points[0].passage).toBeLessThanOrEqual(points[1].passage);
  });
});

describe("reading in the language the text was written in", () => {
  const options = [
    { id: "s1", label: "Atölye" },
    { id: "s2", label: "Mutfak" },
  ];

  it("reads a Turkish preference with the Turkish word lists", () => {
    const stances = heuristicStances("Atölye kesinlikle olsun ama mutfak gereksiz, onu istemiyorum.", options);
    expect(stances.find((s) => s.optionId === "s1")?.support).toBeGreaterThan(0);
    expect(stances.find((s) => s.optionId === "s2")?.support).toBeLessThan(0);
  });

  it("finds a Turkish option in a Turkish rationale and answers the reader in their language", async () => {
    const input = {
      decisionId: "k1",
      title: "Bütçe nereye gitsin?",
      body: "Atölyenin çatısı su alıyor ve onarım bu kış yapılmalı. Diğer seçenek için bir gerekçe yazılmadı.",
      options,
    };
    const turkish = await groundProposal(input, "tr");
    expect(turkish.tradeoffs.s1).toContain("Atölyenin çatısı");
    expect(turkish.tradeoffs.s2).toBeUndefined();
    expect(turkish.crux).toContain("Mutfak");
    expect(turkish.crux).toBe(languageFor("tr").lang.groundingCopy.cruxSomeMissing(["Mutfak"]));

    const english = await groundProposal(input, "en");
    expect(english.tradeoffs).toEqual(turkish.tradeoffs);
    expect(english.crux).toContain("never mentioned");
  });

  it("picks audit questions from Turkish trigger words", () => {
    const asked = questionsFor({
      decisionId: "k1",
      title: "Kira sözleşmesi",
      body: "Depo için iki yıllık bir sözleşme imzalanması öneriliyor.",
      options,
    });
    expect(asked).toContain("reversibility");
  });
});
