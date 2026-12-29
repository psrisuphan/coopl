import {
  CONTACT_FIELDS,
  type ContactField,
  type ProfileContact,
} from "@/shared/models/ProfileContact";

/** A new contact with every field ready for editing. */
export function blankContact(id: string): ProfileContact {
  return {
    id,
    sameAsCompanyAddress: false,
    ...Object.fromEntries(CONTACT_FIELDS.map((field) => [field, ""])) as Record<ContactField, string>,
  };
}

export function tidyContact(contact: ProfileContact): ProfileContact {
  return {
    id: contact.id,
    sameAsCompanyAddress: Boolean(contact.sameAsCompanyAddress),
    ...Object.fromEntries(
      CONTACT_FIELDS.map((field) => [field, (contact[field] ?? "").trim()]),
    ) as Record<ContactField, string>,
  };
}

export function contactIsBlank(contact: ProfileContact): boolean {
  return CONTACT_FIELDS.every((field) => !contact[field].trim());
}

/** Trim every field and leave out cards the user added but never filled in. */
export function tidyContacts(contacts: readonly ProfileContact[]): ProfileContact[] {
  return contacts.map(tidyContact).filter((contact) => !contactIsBlank(contact));
}

/** Label for a contact picker. Every person is equal; there are no role filters. */
export function contactOptionLabel(contact: ProfileContact): string {
  const name = contact.name.trim();
  const position = contact.position.trim();
  if (name) return position ? `${name} · ${position}` : name;
  if (position) return position;
  return contact.email.trim() || contact.phone.trim() || contact.address.trim() || "—";
}
