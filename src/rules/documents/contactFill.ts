import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { FormValues } from "@/models/documents/FormValues";
import type { ContactFieldMap } from "@/models/documents/SectionContact";
import type { ContactField, ProfileContact } from "@/shared/models/ProfileContact";

interface ContactMapping {
  field: ContactField;
  key: string;
}

function mappingsOf(fields: ContactFieldMap): ContactMapping[] {
  return Object.entries(fields).flatMap(([field, keys]) =>
    (Array.isArray(keys) ? keys : keys ? [keys] : []).map((key) => ({
      field: field as ContactField,
      key,
    })));
}

/** Every form key that a contact block can fill. */
export function contactFieldKeys(form: DocumentForm): string[] {
  return [...new Set(form.sections.flatMap((section) =>
    section.contact ? mappingsOf(section.contact.fields).map(({ key }) => key) : []))];
}

/** Copy this contact's details into the mapped form fields. */
export function applyContact(
  fields: ContactFieldMap,
  contact: ProfileContact,
  values: FormValues,
): FormValues {
  const next = { ...values };
  for (const { field, key } of mappingsOf(fields)) {
    next[key] = (contact[field] ?? "").trim();
  }
  return next;
}

/** The contact whose mapped values are all currently in the form, if any. */
export function matchingContact(
  fields: ContactFieldMap,
  contacts: readonly ProfileContact[],
  values: FormValues,
): ProfileContact | undefined {
  const mappings = mappingsOf(fields);
  if (!mappings.some(({ key }) => (values[key] ?? "").trim())) return undefined;
  return contacts.find((contact) =>
    mappings.every(({ field, key }) =>
      (values[key] ?? "").trim() === (contact[field] ?? "").trim()));
}

