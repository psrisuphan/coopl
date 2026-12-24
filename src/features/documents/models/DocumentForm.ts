import type { ScoreTotals } from "./ScoreTotals";
import type { Section } from "./Section";
import type { Size } from "./Size";
import type { WorkPlanRow } from "./WorkPlanRow";

/** Everything that makes one form different from the others: a form.json file. */
export interface DocumentForm {
  pages: Size[];
  sections: Section[];
  workPlan?: WorkPlanRow[];
  scoreTotals?: ScoreTotals;
}
