import { expect, it } from "vitest";
import type { Profile } from "@/models/account/Profile";
import { profileChanges, tidyDetails } from "@/rules/account/profileRules";
import {
  blankContact,
  contactIsBlank,
  contactOptionLabel,
  tidyContacts,
} from "@/shared/lib/contacts";
import type { ProfileContact } from "@/shared/models/ProfileContact";

const profile: Profile = {
  id: "1",
  googleName: "Somchai",
  email: "somchai@example.com",
  internshipStart: "2026-11-02",
  internshipEnd: "2027-03-05",
  prefix: "",
  firstName: "สมชาย",
  lastName: "ใจดี",
  studentId: "6512345678",
};

const manager: ProfileContact = {
  id: "contact-1",
  sameAsCompanyAddress: false,
  name: " สมชาย ",
  position: " Manager ",
  department: "",
  phone: "",
  fax: "",
  email: " boss@example.invalid ",
  address: "",
  postcode: "",
};

it("creates blank contacts and trims or drops them when tidied", () => {
  const blank = blankContact("new");
  expect(blank.sameAsCompanyAddress).toBe(false);
  expect(contactIsBlank(blank)).toBe(true);
  expect(tidyContacts([manager, blank])).toEqual([{
    ...manager,
    name: "สมชาย",
    position: "Manager",
    email: "boss@example.invalid",
  }]);
});

it("builds contact picker labels from the name and position only", () => {
  expect(contactOptionLabel(manager)).toBe("สมชาย · Manager");
  expect(contactOptionLabel({ ...manager, name: "" })).toBe("Manager");
  expect(contactOptionLabel({ ...manager, name: "", position: "" })).toBe("boss@example.invalid");
});

it("sends the contact list only when it changes", () => {
  const before = { ...profile, contacts: [manager] };
  const tidied = tidyContacts([manager]);
  expect(profileChanges(before, before)).toEqual({});
  expect(profileChanges(before, { ...before, contacts: [{ ...manager, name: " ใหม่ " }] }))
    .toEqual({ contacts: [{ ...tidied[0], name: "ใหม่" }] });
  expect(profileChanges(before, { ...before, contacts: [{ ...manager, sameAsCompanyAddress: true }] }))
    .toEqual({ contacts: [{ ...tidied[0], sameAsCompanyAddress: true }] });
  expect(profileChanges(before, { ...before, contacts: [] })).toEqual({ contacts: [] });
  expect(profileChanges(before, { ...before, contacts: [blankContact("blank")] }))
    .toEqual({ contacts: [] });
  expect(profileChanges(before, { ...before, contacts: undefined })).toEqual({});
});

it("trims contact values when tidying a profile", () => {
  const details = tidyDetails({ ...profile, contacts: [manager] });
  expect(details.contacts).toEqual(tidyContacts([manager]));
});
