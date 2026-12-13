import type { Mechanism, MechanismId } from "../types";
import { approval } from "./approval";
import { ranked } from "./ranked";
import { pairwise } from "./pairwise";
import { borda } from "./borda";
import { score } from "./score";
import { quadratic } from "./quadratic";
import { correlation } from "./correlation";
import { consent } from "./consent";
import { allocate } from "./allocate";

export const MECHANISMS: Record<MechanismId, Mechanism<any>> = {
  approval,
  ranked,
  pairwise,
  borda,
  score,
  quadratic,
  correlation,
  consent,
  allocate,
};

/**
 * Display order, and the order the sensitivity analysis runs in. Grouped by
 * what the rule counts: a yes, an order, a score, a budget, an objection, a
 * split.
 */
export const MECHANISM_ORDER: MechanismId[] = [
  "approval",
  "ranked",
  "pairwise",
  "borda",
  "score",
  "quadratic",
  "correlation",
  "consent",
  "allocate",
];

export function isMechanismId(value: unknown): value is MechanismId {
  return typeof value === "string" && value in MECHANISMS;
}

export function getMechanism(id: MechanismId): Mechanism<any> {
  const mechanism = MECHANISMS[id];
  if (!mechanism) throw new Error(`Unknown mechanism: ${id}`);
  return mechanism;
}

export * from "./shared";
export * from "./text";
export { correlationWeights } from "./correlation";
export type { ApprovalShape } from "./approval";
export type { RankedShape } from "./ranked";
export type { PairwiseShape } from "./pairwise";
export type { BordaShape } from "./borda";
export type { ScoreShape } from "./score";
export type { QuadraticShape } from "./quadratic";
export type { CorrelationShape } from "./correlation";
export type { ConsentShape } from "./consent";
export type { AllocateShape } from "./allocate";
