import type { Ballot, Id, Mechanism, Option, PreferenceVector } from "../types";
import { APPROVAL_THRESHOLD, contestOf, labelOf, stanceFor, winnerOf } from "./shared";
import { mechanismLines, mechanismText } from "./text";

export interface ApprovalShape {
  approved: Id[];
}

/**
 * Approval voting. The projection keeps only the sign of `support`, which is
 * exactly the information approval voting is able to count. Everything else
 * the participant told us is discarded here and recovered by other mechanisms.
 */
export const approval: Mechanism<ApprovalShape> = {
  id: "approval",
  name: mechanismText("approval").name,
  question: mechanismText("approval").question,

  project(vector: PreferenceVector, options: Option[]): Ballot<ApprovalShape> {
    const approved = options
      .filter((o) => stanceFor(vector, o.id).support >= APPROVAL_THRESHOLD)
      .map((o) => o.id);
    return { mechanismId: "approval", subjectId: vector.subjectId, decisionId: vector.decisionId, shape: { approved } };
  },

  explain(ballot, options, locale) {
    const lines = mechanismLines(locale);
    if (ballot.shape.approved.length === 0) return [lines.approvalNone];
    return [
      lines.approvalList(ballot.shape.approved.map((id) => labelOf(options, id)).join(", ")),
      lines.approvalEqual,
    ];
  },

  tally(ballots, options) {
    const scores = options.map((option) => ({
      optionId: option.id,
      score: ballots.filter((b) => b.shape.approved.includes(option.id)).length,
      unit: "approvals",
    }));
    return {
      mechanismId: "approval",
      winnerId: winnerOf(scores),
      scores,
      participantCount: ballots.length,
      contest: contestOf(scores),
      redLines: [],
      notes: [],
    };
  },
};
