export const CONTACT_FIELDS = [
  "name",
  "position",
  "department",
  "phone",
  "fax",
  "email",
  "address",
  "postcode",
] as const;

export type ContactField = (typeof CONTACT_FIELDS)[number];

export const CONTACT_MAX_LENGTHS: Record<ContactField, number> = {
  name: 150,
  position: 100,
  department: 100,
  phone: 50,
  fax: 50,
  email: 150,
  address: 300,
  postcode: 10,
};

/** A person who appears on the internship documents. */
export interface ProfileContact extends Record<ContactField, string> {
  id: string;
  /** Use the profile's company address and postcode wherever the form asks for this person's address. */
  sameAsCompanyAddress: boolean;
}
