import type { InkName } from "./inks";

/** Forms this site can fill in. */
export const FORM_IDS = [
  "pt01",
  "pt03",
  "pt04",
  "pt05",
  "pt06",
  "pt07",
  "pt08",
  "pt09",
] as const;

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

/** One line of writing space on the page, in PDF points from the top left. */
export interface Slot {
  page: number;
  x0: number;
  x1: number;
  baseline: number;
}

export interface Size {
  width: number;
  height: number;
}

/** A box on a page, in PDF points from the top left. */
export interface Area extends Size {
  page: number;
  x: number;
  y: number;
}

/** What we know about the student who is signed in. */
export interface Student {
  name: string;
  studentId: string;
}

export interface FieldOption {
  value: string;
  label: string;
  /** Where to put an "X" when this option is chosen. */
  markSlot?: Slot;
}

export type FieldKind = "text" | "textarea" | "date" | "choice" | "select" | "ink" | "image";

export interface Field {
  key: string;
  label: string;
  kind: FieldKind;
  /** Long text continues from one slot to the next. */
  slots: Slot[];
  /** Shares a row with the previous field on screen. */
  inline?: boolean;
  maxChars?: number;
  defaultValue?: string;
  /** Filled in from the signed-in student's profile. */
  studentKey?: keyof Student;
  /** Written in the middle of its slot instead of at the start. */
  centred?: boolean;
  /** The text is printed again here, centred, e.g. under a signature line. */
  repeatSlot?: Slot;
  /** Key of the "ink" field that colours this text. */
  inkKey?: string;
  /** Box that the uploaded picture must fit in. */
  imageArea?: Area;
  options?: FieldOption[];
}

export interface Section {
  title: string;
  fields: Field[];
}

/** One topic of the PT-05 work plan and its row of week cells. */
export interface WorkPlanRow {
  topicKey: string;
  startKey: string;
  endKey: string;
  numberSlot: Slot;
  weekSlots: Slot[];
}

/** Scores that are added up, then divided to give the group its weight. */
export interface ScoreGroup {
  scoreKeys: string[];
  divisor: number;
  sumSlot: Slot;
  resultSlot: Slot | null;
}

export interface ScoreTotals {
  groups: ScoreGroup[];
  grandTotalSlot: Slot | null;
}

export interface DocumentForm {
  pages: Size[];
  sections: Section[];
  workPlan?: WorkPlanRow[];
  scoreTotals?: ScoreTotals;
}

/** What the user entered, by field key. Dates are "YYYY-MM-DD". */
export type FormValues = Record<string, string>;

/** An uploaded picture, ready to put on the page. */
export interface Picture extends Size {
  /** JPEG as a data URL. */
  url: string;
}

/** Uploaded pictures, by field key. */
export type FormPictures = Record<string, Picture>;

/** Why something the user entered was left off the document. */
export type FieldProblem =
  | "too-long"
  | "unsupported-character"
  | "end-before-start"
  | "unreadable-picture";

export type FieldProblems = Record<string, FieldProblem>;

/** Text at its final position. The preview and the PDF both draw these. */
export interface PlacedText {
  page: number;
  text: string;
  x: number;
  baseline: number;
  fontSize: number;
  /** Overrides the colour chosen for the whole document. */
  ink?: InkName;
}

/** A picture at its final position. */
export interface PlacedPicture extends Area {
  url: string;
}

export interface FormLayout {
  texts: PlacedText[];
  pictures: PlacedPicture[];
  problems: FieldProblems;
}
