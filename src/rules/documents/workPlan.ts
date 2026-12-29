import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { FieldProblems } from "@/models/documents/FieldProblem";
import type { PlacedText } from "@/models/documents/FormLayout";
import type { FormValues } from "@/models/documents/FormValues";
import type { WorkPlanRow } from "@/models/documents/WorkPlanRow";
import { translate } from "@/shared/i18n/translate";
import { placeMark } from "./placement";

interface WorkPlanLayout {
  texts: PlacedText[];
  problems: FieldProblems;
}

/** The week selects store the index of a week, or "" when left open. */
function parseWeek(value: string | undefined): number | null {
  return value ? Number(value) : null;
}

// Store the row kind in the session draft alongside the three editable values.
function rowKeys(row: WorkPlanRow) {
  return [row.topicKey, row.startKey, row.endKey, separatorKey(row)];
}

function separatorKey(row: WorkPlanRow) {
  return `separator_${row.topicKey}`;
}

export function isSeparator(row: WorkPlanRow, values: FormValues) {
  return values[separatorKey(row)] === "1";
}

function taskNumbers(rows: WorkPlanRow[], values: FormValues) {
  let number = 0;
  return rows.map((row) => (isSeparator(row, values) ? null : ++number));
}

/** Keep headings, error labels and the PDF in sync. A separator only has optional text. */
export function workPlanEditor(form: DocumentForm, values: FormValues, size: number): DocumentForm {
  const plan = form.workPlan;
  if (!plan) return form;
  const numbers = taskNumbers(plan, values);
  const sections = form.sections.flatMap((section) => {
    const topic = section.fields[0];
    if (!topic) return section;
    const index = plan.findIndex((row) => row.topicKey === topic.key);
    if (index < 0) return section;
    if (index >= size) return [];
    const number = numbers[index] ?? null;
    return number === null
      ? {
          title: translate("th", "docs.workPlan.separator"),
          titleEn: translate("en", "docs.workPlan.separator"),
          fields: [{
            ...topic,
            label: translate("th", "docs.workPlan.groupLabel"),
            labelEn: translate("en", "docs.workPlan.groupLabel"),
          }],
        }
      : {
          ...section,
          title: translate("th", "docs.workPlan.topicNumbered", { number }),
          titleEn: translate("en", "docs.workPlan.topicNumbered", { number }),
        };
  });
  return { ...form, sections };
}

/** Number every row in use, and put an "X" in each week from start to end. */
export function layoutWorkPlan(rows: WorkPlanRow[], values: FormValues): WorkPlanLayout {
  const layout: WorkPlanLayout = { texts: [], problems: {} };

  const numbers = taskNumbers(rows, values);
  rows.forEach((row, index) => {
    const number = numbers[index];
    if (number === null) return;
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

    layout.texts.push(placeMark(String(number), row.numberSlot));
    if (firstWeek === null || lastWeek === null) return;
    const weeks = row.weekSlots.slice(firstWeek, lastWeek + 1);
    layout.texts.push(...weeks.map((slot) => placeMark("X", slot)));
  });
  return layout;
}

/** Move the contents, leaving each row's PDF coordinates and field keys in place. */
export function moveWorkPlanRow(
  rows: WorkPlanRow[], values: FormValues, from: number, to: number,
): FormValues {
  if (from === to || !rows[from] || !rows[to]) return values;

  const order = rows.slice();
  order.splice(to, 0, ...order.splice(from, 1));
  const next = { ...values };
  for (let index = Math.min(from, to); index <= Math.max(from, to); index++) {
    const source = order[index]!;
    const target = rows[index]!;
    const sourceKeys = rowKeys(source);
    rowKeys(target).forEach((key, position) => {
      const value = values[sourceKeys[position]!];
      if (value === undefined) delete next[key];
      else next[key] = value;
    });
  }
  return next;
}

/** Even a week-only row or an untitled separator occupies its slot. */
export function freeWorkPlanRow(rows: WorkPlanRow[], values: FormValues, from: number) {
  return rows.findIndex((row, index) => index >= from && rowKeys(row).every((key) => !values[key]));
}

export function insertSeparator(rows: WorkPlanRow[], values: FormValues, index: number): FormValues {
  const row = rows[index];
  const free = freeWorkPlanRow(rows, values, index);
  if (!row || free < 0) return values;
  return { ...moveWorkPlanRow(rows, values, free, index), [separatorKey(row)]: "1" };
}

/** Preserve a typed heading as a task. Close the gap only for a blank separator. */
export function removeSeparator(rows: WorkPlanRow[], values: FormValues, index: number): FormValues {
  const row = rows[index];
  if (!row || !isSeparator(row, values)) return values;
  const next = { ...values };
  delete next[separatorKey(row)];
  return next[row.topicKey] ? next : moveWorkPlanRow(rows, next, index, rows.length - 1);
}

/** Old drafts may contain gaps, an unnamed separator or a week without a topic. */
export function workPlanSize(rows: WorkPlanRow[], values: FormValues) {
  let size = 1;
  rows.forEach((row, index) => {
    if (rowKeys(row).some((key) => values[key])) size = index + 1;
  });
  return size;
}

export function deleteWorkPlanRow(rows: WorkPlanRow[], values: FormValues, index: number) {
  if (!rows[index]) return values;
  const next = { ...values };
  for (const key of rowKeys(rows[index])) delete next[key];
  return moveWorkPlanRow(rows, next, index, rows.length - 1);
}
