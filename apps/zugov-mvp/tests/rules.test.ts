import { describe, expect, it } from "vitest";
import { analyseSensitivity, decide } from "../lib/core/decide";
import { MECHANISM_ORDER, correlationWeights, getMechanism, mechanismText } from "../lib/core/mechanisms";
import { buildReceipt, verifyReceipt } from "../lib/core/receipt";
import type { Option, PreferenceVector, Stance } from "../lib/core/types";
import { LOCALES } from "../lib/i18n/locale";

const A: Option = { id: "a", label: "Workshop" };
const B: Option = { id: "b", label: "Kitchen" };
const C: Option = { id: "c", label: "Quiet room" };
const OPTIONS = [A, B, C];

function voter(id: string, support: Record<string, number>, mostImportant?: string): PreferenceVector {
  const stances: Stance[] = OPTIONS.map((option) => ({
    optionId: option.id,
    support: support[option.id] ?? 0,
    confidence: 0.5,
    salience: mostImportant === option.id ? 1 : 0.35,
    redLine: false,
  }));
  return { subjectId: id, decisionId: "d", stances, source: "form", createdAt: "2026-01-01T00:00:00.000Z", confirmed: true };
}

describe("the nine counting rules", () => {
  it("has text in both languages for every rule", () => {
    expect(MECHANISM_ORDER).toHaveLength(9);
    for (const id of MECHANISM_ORDER) {
      for (const locale of LOCALES) {
        const text = mechanismText(id, locale);
        expect(text.name.length).toBeGreaterThan(1);
        expect(text.question.length).toBeGreaterThan(8);
        expect(text.when.length).toBeGreaterThan(8);
      }
      const names = new Set(LOCALES.map((locale) => mechanismText(id, locale).name));
      expect(names.size).toBe(LOCALES.length);
    }
  });

  it("counts the same numbers in either language", () => {
    const room = [
      voter("1", { a: 1, b: 0, c: -1 }, "a"),
      voter("2", { a: 0, b: 1, c: -1 }, "b"),
      voter("3", { a: -1, b: 1, c: 0 }, "b"),
      voter("4", { a: 1, b: -1, c: 0 }, "a"),
    ];
    for (const id of MECHANISM_ORDER) {
      const english = decide(room, OPTIONS, id);
      for (const locale of LOCALES) {
        const localised = decide(room, OPTIONS, id, locale);
        expect(localised.winnerId).toBe(english.winnerId);
        expect(localised.scores).toEqual(english.scores);
        expect(localised.notes.length).toBe(english.notes.length);
      }
    }
  });

  it("explains a ballot under every rule without throwing", () => {
    const one = voter("1", { a: 1, b: 0, c: -1 }, "a");
    for (const id of MECHANISM_ORDER) {
      const mechanism = getMechanism(id);
      for (const locale of LOCALES) {
        const lines = mechanism.explain(mechanism.project(one, OPTIONS), OPTIONS, locale);
        expect(lines.length).toBeGreaterThan(0);
        expect(lines.every((line: string) => line.trim().length > 0)).toBe(true);
      }
    }
  });

  it("builds the same receipt whatever language the result page was read in", () => {
    const room = [voter("1", { a: 1, c: -1 }, "a"), voter("2", { b: 1 }, "b"), voter("3", { a: 1, b: 1 }, "a")];
    for (const id of MECHANISM_ORDER) {
      decide(room, OPTIONS, id, "tr");
      const receipt = buildReceipt({ decisionId: "d", title: "t", options: OPTIONS, mechanismId: id, preferences: room, salt: "s" });
      const check = verifyReceipt(receipt);
      expect(check.digestMatches).toBe(true);
      expect(check.tallyMatches).toBe(true);
    }
  });
});

describe("head to head", () => {
  it("picks the option that beats every other, even when it has the fewest first places", () => {
    // B is nobody's enemy: first for one, second for the other four.
    const room = [
      voter("1", { a: 1, b: 0.5, c: -0.2 }),
      voter("2", { a: 1, b: 0.5, c: -0.2 }),
      voter("3", { c: 1, b: 0.5, a: -0.2 }),
      voter("4", { c: 1, b: 0.5, a: -0.2 }),
      voter("5", { b: 1, a: 0.2, c: 0.1 }),
    ];
    const outcome = decide(room, OPTIONS, "pairwise");
    expect(outcome.winnerId).toBe("b");
    expect(outcome.notes[0]).toContain("beats every other option");
    // Instant runoff eliminates B first, which is exactly the case this rule exists for.
    expect(decide(room, OPTIONS, "ranked").winnerId).not.toBe("b");
  });

  it("reports a cycle instead of inventing a winner", () => {
    const room = [
      voter("1", { a: 1, b: 0.5, c: 0 }),
      voter("2", { b: 1, c: 0.5, a: 0 }),
      voter("3", { c: 1, a: 0.5, b: 0 }),
    ];
    const outcome = decide(room, OPTIONS, "pairwise");
    expect(outcome.winnerId).toBeNull();
    expect(outcome.notes[0]).toContain("cycle");
  });
});

describe("points by rank", () => {
  it("gives n - 1 points for a first place and one less for each place below", () => {
    const outcome = decide([voter("1", { a: 1, b: 0.5, c: 0 })], OPTIONS, "borda");
    const points = Object.fromEntries(outcome.scores.map((s) => [s.optionId, s.score]));
    expect(points).toEqual({ a: 2, b: 1, c: 0 });
  });

  it("gives nothing to an option the participant is against", () => {
    const outcome = decide([voter("1", { a: 1, b: -1, c: -1 })], OPTIONS, "borda");
    const points = Object.fromEntries(outcome.scores.map((s) => [s.optionId, s.score]));
    expect(points).toEqual({ a: 2, b: 0, c: 0 });
  });
});

describe("scoring", () => {
  it("averages a 0 to 10 score per option", () => {
    const outcome = decide([voter("1", { a: 1, b: 0, c: -1 }), voter("2", { a: 0, b: 0, c: -1 })], OPTIONS, "score");
    const scores = Object.fromEntries(outcome.scores.map((s) => [s.optionId, s.score]));
    expect(scores).toEqual({ a: 7.5, b: 5, c: 0 });
    expect(outcome.winnerId).toBe("a");
  });
});

describe("bridging (correlation-weighted quadratic)", () => {
  const ballotsOf = (room: PreferenceVector[]) => room.map((v) => getMechanism("correlation").project(v, OPTIONS));

  it("counts m identical ballots as the square root of m", () => {
    const bloc = Array.from({ length: 9 }, (_, i) => voter(`bloc${i}`, { a: 1 }, "a"));
    const weights = correlationWeights(ballotsOf(bloc), OPTIONS);
    weights.forEach((weight) => expect(weight).toBeCloseTo(1 / 3, 6));

    const alone = decide([bloc[0]], OPTIONS, "correlation").scores.find((s) => s.optionId === "a")!.score;
    const together = decide(bloc, OPTIONS, "correlation").scores.find((s) => s.optionId === "a")!.score;
    expect(together / alone).toBeCloseTo(3, 3);
  });

  it("leaves ballots that share no direction at full weight", () => {
    const room = [voter("1", { a: 1 }, "a"), voter("2", { b: 1 }, "b"), voter("3", { c: 1 }, "c")];
    expect(correlationWeights(ballotsOf(room), OPTIONS)).toEqual([1, 1, 1]);
  });

  it("does not shrink a ballot for opposing a bloc", () => {
    const room = [voter("1", { a: 1 }, "a"), voter("2", { a: 1 }, "a"), voter("3", { a: -1 }, "a")];
    const weights = correlationWeights(ballotsOf(room), OPTIONS);
    expect(weights[2]).toBe(1);
    expect(weights[0]).toBeLessThan(1);
  });

  it("lets support from different corners beat a larger bloc that plain quadratic voting hands the win", () => {
    // Six people vote as one for A. Five people who agree on nothing else each give B part of their credits.
    const bloc = Array.from({ length: 6 }, (_, i) => voter(`bloc${i}`, { a: 1 }, "a"));
    const others = [
      voter("o1", { b: 1, c: 1 }, "b"),
      voter("o2", { b: 1, c: -1 }, "b"),
      voter("o3", { b: 1, a: -0.3 }, "b"),
      voter("o4", { b: 1, c: 0.6 }, "c"),
      voter("o5", { b: 1, c: -0.6 }, "c"),
    ];
    const room = [...bloc, ...others];
    expect(decide(room, OPTIONS, "quadratic").winnerId).toBe("a");
    expect(decide(room, OPTIONS, "correlation").winnerId).toBe("b");
  });

  it("shows up in the rule comparison", () => {
    const room = [voter("1", { a: 1 }, "a"), voter("2", { b: 1 }, "b")];
    const report = analyseSensitivity(room, OPTIONS, "tr");
    expect(report.byMechanism.map((entry) => entry.mechanismId)).toEqual(MECHANISM_ORDER);
    expect(report.byMechanism.find((entry) => entry.mechanismId === "correlation")?.name).toBe("Köprü");
  });
});
