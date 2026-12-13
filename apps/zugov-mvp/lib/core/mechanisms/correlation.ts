import type { Ballot, Id, Mechanism, Option } from "../types";
import { contestOf, creditsOf, fix, labelOf, votesOf, winnerOf } from "./shared";
import { spentCredits } from "./quadratic";
import { mechanismLines, mechanismText } from "./text";

export interface CorrelationShape {
  /** optionId -> signed credits spent, exactly as in the weighted rule. */
  credits: Record<Id, number>;
}

/**
 * Bridging: correlation-weighted quadratic voting.
 *
 * Plain quadratic voting makes one person's intensity expensive. It does
 * nothing about fifty people who vote as one. A bloc of m identical ballots
 * still counts m times, so whoever can assemble the largest disciplined group
 * decides, and the square root that was supposed to restrain concentrated
 * power restrains only individuals.
 *
 * This rule applies the same square root one level up. Each ballot is first
 * turned into quadratic votes, v_i[k] = sign(c) * sqrt(|c|). Then every pair
 * of ballots gets a similarity
 *
 *     rho_ij = max(0, cosine(v_i, v_j))
 *
 * and each ballot a weight
 *
 *     w_i = 1 / sqrt(1 + sum over j != i of rho_ij^2)
 *
 * The score of option k is the sum of w_i * v_i[k].
 *
 * What that does, in the two cases worth knowing by heart:
 *
 *  - m ballots that are identical have rho = 1 with each other, so each weighs
 *    1 / sqrt(m) and the bloc as a whole counts sqrt(m). A hundred people
 *    voting in lockstep carry the weight of ten independent voices.
 *  - Ballots that share no direction (rho = 0) keep weight 1. Agreement
 *    between people who otherwise disagree is counted in full, which is what
 *    "support from different corners of the room" means in arithmetic.
 *
 * Opposition is not correlation. Two ballots pointing opposite ways have a
 * negative cosine, which is clamped to zero, so disagreeing with a bloc never
 * shrinks a ballot.
 *
 * Limits, stated here because they belong next to the formula:
 *
 *  - With two options most of a room is "correlated" by construction, and the
 *    rule compresses any majority toward its square root. It is meant for
 *    decisions with several options or for a series of decisions.
 *  - Similarity is measured inside one decision. A bloc that coordinates to
 *    look different on paper is not detected. A version that measures
 *    correlation across a community's past decisions is the real target, and
 *    it needs the tally to see ballot history, which the private (MACI) path
 *    does not expose today.
 *  - The definition is ZuGov's own first version and has not been reviewed by
 *    anyone outside the project.
 */
export const correlation: Mechanism<CorrelationShape> = {
  id: "correlation",
  name: mechanismText("correlation").name,
  question: mechanismText("correlation").question,

  project(vector, options): Ballot<CorrelationShape> {
    return {
      mechanismId: "correlation",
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
      lines.correlationHow,
    ];
  },

  tally(ballots, options, locale) {
    const lines = mechanismLines(locale);
    const weights = correlationWeights(ballots, options);
    const scores = options.map((option) => ({
      optionId: option.id,
      score: fix(
        ballots.reduce((acc, b, i) => acc + weights[i] * votesOf(b.shape.credits[option.id] ?? 0), 0),
      ),
      unit: "weighted votes",
    }));

    const notes: string[] = [];
    if (ballots.length > 1) {
      const mean = weights.reduce((a, b) => a + b, 0) / weights.length;
      notes.push(mean > 0.995 ? lines.correlationNoDiscount : lines.correlationDiscount(Math.round(mean * 100)));
    }

    return {
      mechanismId: "correlation",
      winnerId: winnerOf(scores),
      scores,
      participantCount: ballots.length,
      contest: contestOf(scores),
      redLines: [],
      notes,
    };
  },
};

/** One weight per ballot, in ballot order. Exported so a test can pin the formula down. */
export function correlationWeights(ballots: Ballot<CorrelationShape>[], options: Option[]): number[] {
  const vectors = ballots.map((ballot) => options.map((o) => votesOf(ballot.shape.credits[o.id] ?? 0)));
  const norms = vectors.map((v) => Math.sqrt(v.reduce((acc, x) => acc + x * x, 0)));
  const load = new Array<number>(ballots.length).fill(0);

  for (let i = 0; i < vectors.length; i += 1) {
    if (norms[i] === 0) continue;
    for (let j = i + 1; j < vectors.length; j += 1) {
      if (norms[j] === 0) continue;
      let dot = 0;
      for (let k = 0; k < options.length; k += 1) dot += vectors[i][k] * vectors[j][k];
      const rho = Math.max(0, dot / (norms[i] * norms[j]));
      load[i] += rho * rho;
      load[j] += rho * rho;
    }
  }

  return load.map((value) => 1 / Math.sqrt(1 + value));
}
