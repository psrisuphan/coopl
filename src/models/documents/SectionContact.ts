import type { ContactField } from "@/shared/models/ProfileContact";

/** Which form fields each contact detail fills in a section. */
export type ContactFieldMap = Partial<Record<ContactField, string | string[]>>;

export interface SectionContact {
  fields: ContactFieldMap;
}
