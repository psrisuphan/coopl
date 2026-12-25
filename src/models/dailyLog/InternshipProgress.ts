export type InternshipPhase = "before" | "active" | "after";

/** How far an internship has come. */
export interface InternshipProgress {
  phase: InternshipPhase;
  /** Counted from 1; weeks start on Sunday. */
  week: number;
  totalWeeks: number;
  recordedDays: number;
  elapsedWorkdays: number;
  totalWorkdays: number;
  elapsedPercent: number;
}
