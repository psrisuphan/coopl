import type { Slot } from "./Slot";

/** Scores that are added up, then divided to give the group its weight. */
export interface ScoreGroup {
  scoreKeys: string[];
  divisor: number;
  sumSlot: Slot;
  resultSlot: Slot | null;
}

/** The totals that staff would otherwise work out by hand. */
export interface ScoreTotals {
  groups: ScoreGroup[];
  grandTotalSlot: Slot | null;
}
