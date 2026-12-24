import {
  fitFontSize,
  isPrintable,
  normalizeText,
  splitIntoLines,
  TEXT_INSET,
} from "./textFitting";
import type {
  DocumentForm,
  Field,
  FieldProblem,
  FormLayout,
  FormValues,
  PlacedText,
  Slot,
} from "./types";

/** Lifts text so it sits just above the dotted line instead of on it. */
const LINE_CLEARANCE = 1.5;

function placeLine(text: string, slot: Slot): PlacedText | null {
  const fontSize = fitFontSize(text, slot);
  if (fontSize === null) return null;
  return {
    page: slot.page,
    text,
    x: slot.x0 + TEXT_INSET,
    baseline: slot.baseline - LINE_CLEARANCE,
    fontSize,
  };
}

function placeField(field: Field, value: string): PlacedText[] | FieldProblem {
  const text = normalizeText(value);
  if (!isPrintable(text)) return "unsupported-character";

  const lines = splitIntoLines(text, field.slots);
  if (lines === null) return "too-long";

  // splitIntoLines never returns more lines than there are slots.
  return lines.flatMap((line, index) => placeLine(line, field.slots[index]!) ?? []);
}

export function formFields(form: DocumentForm): Field[] {
  return form.sections.flatMap((section) => section.fields);
}

/** Decide where every typed value goes, and which ones cannot be printed. */
export function layoutForm(form: DocumentForm, values: FormValues): FormLayout {
  const layout: FormLayout = { texts: [], problems: {} };
  for (const field of formFields(form)) {
    const result = placeField(field, values[field.key] ?? "");
    if (typeof result === "string") layout.problems[field.key] = result;
    else layout.texts.push(...result);
  }
  return layout;
}
