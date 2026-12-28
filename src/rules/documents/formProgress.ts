import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { Field } from "@/models/documents/Field";
import type { FieldProblems } from "@/models/documents/FieldProblem";
import type { FormValues } from "@/models/documents/FormValues";
import type { FormPictures } from "@/models/documents/Picture";
import { formFields } from "./formLayout";
import { isSeparator } from "./workPlan";

/** Colours and week choices are optional settings, not blanks to fill in. */
function isBlankToFill({ kind }: Field): boolean {
  return kind !== "ink" && kind !== "select";
}

/** How many blanks of the form have been filled in. */
export function countFilled(form: DocumentForm, values: FormValues, pictures: FormPictures) {
  const spacers = new Set(form.workPlan
    ?.filter((row) => isSeparator(row, values) && !values[row.topicKey]?.trim())
    .map((row) => row.topicKey));
  const blanks = formFields(form).filter((field) => isBlankToFill(field) && !spacers.has(field.key));
  const filled = blanks.filter(({ key }) => values[key]?.trim() || key in pictures);
  return { filled: filled.length, total: blanks.length };
}

/** Few enough names to keep the download button in view. */
const MAX_NAMES = 3;

/** Names of the fields that were left off the document, with their section. */
export function describeProblems(form: DocumentForm, problems: FieldProblems): string {
  const names = form.sections.flatMap(({ title, fields }) =>
    fields.filter(({ key }) => problems[key]).map(({ label }) => `${title} › ${label}`),
  );
  const hiddenCount = names.length - MAX_NAMES;
  const shown = names.slice(0, MAX_NAMES).join(", ");
  return hiddenCount > 0 ? `${shown} และอีก ${hiddenCount} ช่อง` : shown;
}

/** Fields as they appear on screen: an `inline` field joins the row before it. */
export function groupIntoRows(fields: Field[]): Field[][] {
  const rows: Field[][] = [];
  for (const field of fields) {
    const previousRow = rows.at(-1);
    if (field.inline && previousRow) previousRow.push(field);
    else rows.push([field]);
  }
  return rows;
}
