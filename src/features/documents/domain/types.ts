/** Forms this site can fill in. */
const FORM_IDS = ["pt01"] as const;

export type FormId = (typeof FORM_IDS)[number];

export function isFormId(id: unknown): id is FormId {
  return FORM_IDS.some((formId) => formId === id);
}

/** One official document, whether or not this site can fill it in. */
export interface DocumentInfo {
  id: string;
  code: string;
  title: string;
  /** Names of the blank files, preferred format first. */
  blankFiles: string[];
}

/** One dotted line on the printed form, in PDF points from the top left. */
export interface Slot {
  page: number;
  x0: number;
  x1: number;
  baseline: number;
}

export interface Field {
  key: string;
  label: string;
  kind: "text";
  /** Shares a row with the previous field on screen. */
  inline: boolean;
  maxChars: number | null;
  /** Long text continues from one slot to the next. */
  slots: Slot[];
}

export interface Section {
  title: string;
  fields: Field[];
}

export interface PageSize {
  width: number;
  height: number;
}

export interface DocumentForm {
  pages: PageSize[];
  sections: Section[];
}

/** What the user typed, by field key. */
export type FormValues = Record<string, string>;

/** Why a field's text was left off the document. */
export type FieldProblem = "too-long" | "unsupported-character";

/** Text at its final position. The preview and the PDF both draw these. */
export interface PlacedText {
  page: number;
  text: string;
  x: number;
  baseline: number;
  fontSize: number;
}

export interface FormLayout {
  texts: PlacedText[];
  problems: Record<string, FieldProblem>;
}
