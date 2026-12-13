import type { Ballot, Id, Mechanism } from "../types";
import { contestOf, labelOf, orderOf, winnerOf } from "./shared";
import { mechanismLines, mechanismText } from "./text";

export interface BordaShape {
  /** Best first. Anything left off earns no points. */
  order: Id[];
}

/**
 * Points by rank (Borda count).
 *
 * With n options a first place is worth n - 1 points and each place below it
 * one less. It rewards being acceptable to many over being loved by a few, so
 * everyone's second choice can beat an option that half the room puts first
 * and the other half puts last.
 */
export const borda: Mechanism<BordaShape> = {
  id: "borda",
  name: mechanismText("borda").name,
  question: mechanismText("borda").question,

  project(vector, options): Ballot<BordaShape> {
    return {
      mechanismId: "borda",
      subjectId: vector.subjectId,
      decisionId: vector.decisionId,
      shape: { order: orderOf(vector, options) },
    };
  },

  explain(ballot, options, locale) {
    const lines = mechanismLines(locale);
    if (ballot.shape.order.length === 0) return [lines.rankedNone];
    const named = ballot.shape.order.map((id, i) => `${i + 1}. ${labelOf(options, id)}`);
    return [lines.bordaOrder(named.join("  ·  ")), lines.bordaHow(Math.max(0, options.length - 1))];
  },

  tally(ballots, options) {
    const top = options.length - 1;
    const points: Record<Id, number> = {};
    options.forEach((o) => (points[o.id] = 0));
    for (const ballot of ballots) {
      ballot.shape.order.forEach((id, place) => {
        if (id in points) points[id] += Math.max(0, top - place);
      });
    }
    const scores = options.map((o) => ({ optionId: o.id, score: points[o.id], unit: "points" }));
    return {
      mechanismId: "borda",
      winnerId: winnerOf(scores),
      scores,
      participantCount: ballots.length,
      contest: contestOf(scores),
      redLines: [],
      notes: [],
    };
  },
};
