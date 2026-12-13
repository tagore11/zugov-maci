import type { Ballot, Id, Mechanism } from "../types";
import { contestOf, creditsOf, fix, labelOf, votesOf, winnerOf } from "./shared";
import { mechanismLines, mechanismText } from "./text";

export interface QuadraticShape {
  /** optionId -> signed credits spent. Sum of |credits| never exceeds the budget. */
  credits: Record<Id, number>;
}

/**
 * Quadratic voting. Intensity costs the square of the votes it buys, so a
 * participant who cares about one thing very much cannot also dominate
 * everything else. `salience` is the budget split; `support` is the direction.
 */
export const quadratic: Mechanism<QuadraticShape> = {
  id: "quadratic",
  name: mechanismText("quadratic").name,
  question: mechanismText("quadratic").question,

  project(vector, options): Ballot<QuadraticShape> {
    return {
      mechanismId: "quadratic",
      subjectId: vector.subjectId,
      decisionId: vector.decisionId,
      shape: { credits: creditsOf(vector, options) },
    };
  },

  explain(ballot, options, locale) {
    const lines = mechanismLines(locale);
    const spent = spentCredits(ballot.shape.credits);
    if (spent.length === 0) return [lines.quadraticNone];
    return [
      ...spent.map(([id, c]) =>
        lines.quadraticLine(labelOf(options, id), Math.abs(Math.round(c)), c >= 0, votesOf(c).toFixed(1)),
      ),
      lines.quadraticHow,
    ];
  },

  tally(ballots, options) {
    const scores = options.map((option) => ({
      optionId: option.id,
      score: fix(ballots.reduce((acc, b) => acc + votesOf(b.shape.credits[option.id] ?? 0), 0)),
      unit: "votes",
    }));
    return {
      mechanismId: "quadratic",
      winnerId: winnerOf(scores),
      scores,
      participantCount: ballots.length,
      contest: contestOf(scores),
      redLines: [],
      notes: [],
    };
  },
};

export function spentCredits(credits: Record<Id, number>): Array<[Id, number]> {
  return Object.entries(credits)
    .filter(([, c]) => Math.abs(c) >= 1)
    .sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
}
