import type { Area } from "@/models/documents/Area";
import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { Field } from "@/models/documents/Field";
import type { FieldProblem } from "@/models/documents/FieldProblem";
import type { FormLayout, PlacedPicture, PlacedText } from "@/models/documents/FormLayout";
import type { FormValues } from "@/models/documents/FormValues";
import type { InkName } from "@/models/documents/InkName";
import type { FormPictures, Picture } from "@/models/documents/Picture";
import type { Student } from "@/models/documents/Student";
import { formatThaiDate } from "@/shared/lib/thaiDate";
import { isInkName } from "./inks";
import { placeMark, placeText } from "./placement";
import { layoutScoreTotals } from "./scoreTotals";
import { isPrintable, normalizeText, splitIntoLines } from "./textFitting";
import { layoutWorkPlan } from "./workPlan";

export function formFields(form: DocumentForm): Field[] {
  return form.sections.flatMap((section) => section.fields);
}

/** What an untouched form contains: the details known from the profile. */
export function defaultValues(form: DocumentForm, student?: Student): FormValues {
  const values: FormValues = {};
  for (const { key, studentKey } of formFields(form)) {
    const value = studentKey && student?.[studentKey];
    if (value) values[key] = value;
  }
  return values;
}

/** Explicit blanks override profile defaults even if the profile loads after Clear. */
export function clearedValues(form: DocumentForm): FormValues {
  const values: FormValues = {};
  for (const { key, studentKey } of formFields(form)) {
    if (studentKey) values[key] = "";
  }
  return values;
}

/** The page a field is printed on, if it is printed at all. */
export function fieldPage(field: Field): number | undefined {
  const target = field.slots[0] ?? field.imageArea ?? field.options?.[0]?.markSlot;
  return target?.page;
}

/** The text of a field as it should be printed. */
function printedText(field: Field, value: string): string {
  switch (field.kind) {
    case "text":
    case "textarea":
      return normalizeText(value);
    case "date":
      return formatThaiDate(value);
    default:
      return "";
  }
}

interface FieldTextLayout {
  texts: PlacedText[];
  problem?: FieldProblem;
}

/** Place a field's own text, and its copy under the signature line if any. */
function layoutFieldText(field: Field, value: string): FieldTextLayout {
  const text = printedText(field, value);
  if (!text) return { texts: [] };
  if (!isPrintable(text)) return { texts: [], problem: "unsupported-character" };

  const align = field.centred ? "centre" : "start";
  const lines = splitIntoLines(text, field.slots);
  // splitIntoLines never returns more lines than there are slots.
  const placed = lines?.map((line, index) => placeText(line, field.slots[index]!, align)) ?? [null];
  if (field.repeatSlot) placed.push(placeText(text, field.repeatSlot, "centre"));

  const texts = placed.filter((item) => item !== null);
  return texts.length === placed.length ? { texts } : { texts, problem: "too-long" };
}

function fieldInk(field: Field, values: FormValues): InkName | undefined {
  const ink = field.inkKey && values[field.inkKey];
  return isInkName(ink) ? ink : undefined;
}

/** Make a picture as large as the area allows, centred, without stretching it. */
function placePicture(picture: Picture, area: Area): PlacedPicture {
  const scale = Math.min(area.width / picture.width, area.height / picture.height);
  const width = picture.width * scale;
  const height = picture.height * scale;
  return {
    page: area.page,
    url: picture.url,
    width,
    height,
    x: area.x + (area.width - width) / 2,
    y: area.y + (area.height - height) / 2,
  };
}

/** Decide where everything the user entered goes, and what cannot be printed. */
export function layoutForm(
  form: DocumentForm,
  values: FormValues,
  pictures: FormPictures = {},
): FormLayout {
  const layout: FormLayout = { texts: [], pictures: [], problems: {} };

  for (const field of formFields(form)) {
    const value = values[field.key] ?? "";
    const { texts, problem } = layoutFieldText(field, value);
    const ink = fieldInk(field, values);
    layout.texts.push(...texts.map((text) => (ink ? { ...text, ink } : text)));
    if (problem) layout.problems[field.key] = problem;

    const markSlot = field.options?.find((option) => option.value === value)?.markSlot;
    if (markSlot) layout.texts.push(placeMark("X", markSlot));

    const picture = pictures[field.key];
    if (picture && field.imageArea) {
      layout.pictures.push(placePicture(picture, field.imageArea));
    }
  }

  if (form.workPlan) {
    const { texts, problems } = layoutWorkPlan(form.workPlan, values);
    layout.texts.push(...texts);
    Object.assign(layout.problems, problems);
  }
  if (form.scoreTotals) layout.texts.push(...layoutScoreTotals(form.scoreTotals, values));
  return layout;
}
