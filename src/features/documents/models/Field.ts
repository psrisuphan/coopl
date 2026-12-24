import type { Area } from "./Area";
import type { FieldOption } from "./FieldOption";
import type { Slot } from "./Slot";
import type { Student } from "./Student";

export type FieldKind = "text" | "textarea" | "date" | "choice" | "select" | "ink" | "image";

/** One blank of a form: how it is filled in, and where it is printed. */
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
