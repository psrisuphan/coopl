import type { Field } from "./Field";

/** A titled group of fields. */
export interface Section {
  title: string;
  titleEn?: string;
  fields: Field[];
}
