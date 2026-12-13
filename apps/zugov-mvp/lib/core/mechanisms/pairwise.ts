import type { Ballot, Id, Mechanism } from "../types";
import { contestOf, fix, labelOf, orderOf, winnerOf } from "./shared";
import { mechanismLines, mechanismText } from "./text";

export interface PairwiseShape {
  /** Best first. Anything left off is ranked below everything on the list. */
  order: Id[];
}

/**
 * Head to head (Condorcet, scored by Copeland).
 *
 * Every option meets every other in a two-way contest decided by which of the
 * two each ballot placed higher. An option that wins all its contests is the
 * one a majority prefers to anything else on the table, which is the strongest
 * claim a single-winner rule can make. Such an option does not always exist:
 * three people can prefer A to B, B to C and C to A. When that happens the
 * count falls back to how many contests each option won and says so.
 */
export const pairwise: Mechanism<PairwiseShape> = {
  id: "pairwise",
  name: mechanismText("pairwise").name,
  question: mechanismText("pairwise").question,

  project(vector, options): Ballot<PairwiseShape> {
    return {
      mechanismId: "pairwise",
      subjectId: vector.subjectId,
      decisionId: vector.decisionId,
      shape: { order: orderOf(vector, options) },
    };
  },

  explain(ballot, options, locale) {
    const lines = mechanismLines(locale);
    if (ballot.shape.order.length === 0) return [lines.rankedNone];
    const named = ballot.shape.order.map((id, i) => `${i + 1}. ${labelOf(options, id)}`);
    return [lines.pairwiseOrder(named.join("  ·  ")), lines.pairwiseHow];
  },

  tally(ballots, options, locale) {
    const lines = mechanismLines(locale);
    const wins: Record<Id, number> = {};
    const beaten: Record<Id, number> = {};
    options.forEach((o) => {
      wins[o.id] = 0;
      beaten[o.id] = 0;
    });

    for (let a = 0; a < options.length; a += 1) {
      for (let b = a + 1; b < options.length; b += 1) {
        const first = options[a].id;
        const second = options[b].id;
        let forFirst = 0;
        let forSecond = 0;
        for (const ballot of ballots) {
          const preferred = prefers(ballot.shape.order, first, second);
          if (preferred === first) forFirst += 1;
          else if (preferred === second) forSecond += 1;
        }
        if (forFirst > forSecond) {
          wins[first] += 1;
          beaten[first] += 1;
        } else if (forSecond > forFirst) {
          wins[second] += 1;
          beaten[second] += 1;
        } else {
          // A drawn pair is half a win each and nobody beat anybody.
          wins[first] += 0.5;
          wins[second] += 0.5;
        }
      }
    }

    const scores = options.map((o) => ({ optionId: o.id, score: fix(wins[o.id]), unit: "pairs won" }));
    const rivals = options.length - 1;
    const beatsAll = options.find((o) => rivals > 0 && beaten[o.id] === rivals);
    const winnerId = beatsAll ? beatsAll.id : winnerOf(scores);

    const notes: string[] = [];
    if (ballots.length > 0 && options.length > 1) {
      notes.push(beatsAll ? lines.pairwiseBeatsAll(labelOf(options, beatsAll.id)) : lines.pairwiseCycle);
    }

    return {
      mechanismId: "pairwise",
      winnerId,
      scores,
      participantCount: ballots.length,
      contest: contestOf(scores),
      redLines: [],
      notes,
    };
  },
};

/** Which of two options this order places higher, or null when it ranks neither. */
function prefers(order: Id[], first: Id, second: Id): Id | null {
  const a = order.indexOf(first);
  const b = order.indexOf(second);
  if (a === -1 && b === -1) return null;
  if (a === -1) return second;
  if (b === -1) return first;
  return a < b ? first : second;
}
