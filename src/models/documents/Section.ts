import type { Field } from "./Field";
import type { SectionContact } from "./SectionContact";

/** A titled group of fields. */
export interface Section {
  title: string;
  titleEn?: string;
  fields: Field[];
  /** This section describes one person; the picker fills its fields from a contact. */
  contact?: SectionContact;
}
