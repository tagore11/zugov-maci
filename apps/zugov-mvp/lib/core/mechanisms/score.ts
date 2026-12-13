import type { Ballot, Id, Mechanism } from "../types";
import { contestOf, fix, stanceFor, winnerOf } from "./shared";
import { mechanismLines, mechanismText } from "./text";

export interface ScoreShape {
  /** optionId -> 0..10. Five is "no preference". */
  scores: Record<Id, number>;
}

const TOP = 10;

/**
 * Scoring (range voting). Each option gets a score on its own, so liking one
 * option says nothing about the others, and the result is the plain average.
 * Unlike the weighted rule there is no budget: a participant can score every
 * option high or every option low.
 */
export const score: Mechanism<ScoreShape> = {
  id: "score",
  name: mechanismText("score").name,
  question: mechanismText("score").question,

  project(vector, options): Ballot<ScoreShape> {
    const scores: Record<Id, number> = {};
    for (const option of options) {
      scores[option.id] = Math.round(((stanceFor(vector, option.id).support + 1) / 2) * TOP);
    }
    return { mechanismId: "score", subjectId: vector.subjectId, decisionId: vector.decisionId, shape: { scores } };
  },

  explain(ballot, options, locale) {
    const lines = mechanismLines(locale);
    const values = Object.values(ballot.shape.scores);
    if (values.length > 0 && values.every((value) => value === TOP / 2)) return [lines.scoreNone];
    return [
      ...options.map((option) => lines.scoreLine(option.label, ballot.shape.scores[option.id] ?? TOP / 2)),
      lines.scoreHow,
    ];
  },

  tally(ballots, options) {
    const scores = options.map((option) => ({
      optionId: option.id,
      score:
        ballots.length === 0
          ? 0
          : fix(ballots.reduce((acc, b) => acc + (b.shape.scores[option.id] ?? TOP / 2), 0) / ballots.length),
      unit: "average score",
    }));
    return {
      mechanismId: "score",
      winnerId: winnerOf(scores),
      scores,
      participantCount: ballots.length,
      contest: contestOf(scores),
      redLines: [],
      notes: [],
    };
  },
};

