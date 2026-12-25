import type { FieldProblems } from "@/models/documents/FieldProblem";
import type { PlacedText } from "@/models/documents/FormLayout";
import type { FormValues } from "@/models/documents/FormValues";
import type { WorkPlanRow } from "@/models/documents/WorkPlanRow";
import { placeMark } from "./placement";

interface WorkPlanLayout {
  texts: PlacedText[];
  problems: FieldProblems;
}

/** The week selects store the index of a week, or "" when left open. */
function parseWeek(value: string | undefined): number | null {
  return value ? Number(value) : null;
}

/** Number every row in use, and put an "X" in each week from start to end. */
export function layoutWorkPlan(rows: WorkPlanRow[], values: FormValues): WorkPlanLayout {
  const layout: WorkPlanLayout = { texts: [], problems: {} };

  rows.forEach((row, index) => {
    const start = parseWeek(values[row.startKey]);
    const end = parseWeek(values[row.endKey]);
    // A topic with only one week chosen lasts for that week.
    const firstWeek = start ?? end;
    const lastWeek = end ?? start;

    if (firstWeek !== null && lastWeek !== null && lastWeek < firstWeek) {
      layout.problems[row.startKey] = "end-before-start";
      return;
    }
    if (firstWeek === null && !values[row.topicKey]?.trim()) return;

    layout.texts.push(placeMark(String(index + 1), row.numberSlot));
    if (firstWeek === null || lastWeek === null) return;
    const weeks = row.weekSlots.slice(firstWeek, lastWeek + 1);
    layout.texts.push(...weeks.map((slot) => placeMark("X", slot)));
  });
  return layout;
}
