import { INTERNSHIP_FIELDS, type InternshipDetails, type Profile, type ProfileDetails } from "@/models/account/Profile";
import type { ProfileProblem } from "@/models/account/ProfileProblem";
import { tidyContacts } from "@/shared/lib/contacts";
import { DEFAULT_WORKING_DAYS } from "@/shared/lib/days";

/** Longest text allowed in each personal detail. */
export const MAX_LENGTHS = { prefix: 30, firstName: 100, lastName: 100, studentId: 30 };

const COMPANY_ADDRESS_FIELDS = [
  "companyAddressNo",
  "companyRoad",
  "companySoi",
  "companySubdistrict",
  "companyDistrict",
  "companyProvince",
] as const;

/** The company address from its separate fields, in printed order. Postcode prints separately. */
export function formatCompanyAddress(details: InternshipDetails): string {
  return COMPANY_ADDRESS_FIELDS
    .map((key) => details[key]?.trim())
    .filter(Boolean)
    .join(" ");
}

/** Only the internship period is required; personal details are optional. */
export function findProfileProblem(details: ProfileDetails): ProfileProblem | null {
  const { internshipStart, internshipEnd } = details;
  if (!internshipStart || !internshipEnd) return "missing-period";
  if (internshipEnd < internshipStart) return "end-before-start";
  const days = details.workingDays;
  if (days !== undefined && (!days || !/^0?1?2?3?4?5?6?$/.test(days))) return "invalid-working-days";
  return null;
}

export function isProfileComplete(profile: ProfileDetails): boolean {
  // Only the dates determine whether setup is required.
  const problem = findProfileProblem(profile);
  return problem !== "missing-period" && problem !== "end-before-start";
}

/** Toggling a weekday preserves the canonical order used in the profile. */
export function toggleWeekday(days: string, weekday: number): string {
  const digit = String(weekday);
  return days.includes(digit) ? days.replace(digit, "") : [...days, digit].sort().join("");
}

/** Name to print on documents, without the prefix, as in the original app. */
export function studentName({ firstName, lastName }: ProfileDetails): string {
  return `${firstName} ${lastName}`.trim();
}

/** Name to greet the user with. */
export function displayName(profile: Profile): string {
  const name = studentName(profile);
  if (name) return `${profile.prefix} ${name}`.trim();
  return profile.googleName || profile.email;
}

/** Remove the spaces around every value. */
export function tidyDetails(details: ProfileDetails): ProfileDetails {
  return {
    internshipStart: details.internshipStart,
    internshipEnd: details.internshipEnd,
    prefix: details.prefix.trim(),
    firstName: details.firstName.trim(),
    lastName: details.lastName.trim(),
    studentId: details.studentId.trim(),
    ...Object.fromEntries(
      INTERNSHIP_FIELDS.filter((key) => details[key] !== undefined)
        .map((key) => [key, details[key]?.trim()]),
    ),
    ...(details.contacts !== undefined && { contacts: tidyContacts(details.contacts) }),
  };
}

/** Send only intentional changes, including explicit clears. */
export function profileChanges(before: ProfileDetails, after: ProfileDetails): Partial<ProfileDetails> {
  const original = tidyDetails(before);
  original.workingDays ??= DEFAULT_WORKING_DAYS;
  const edited = tidyDetails(after);
  const { contacts: originalContacts, ...oldFields } = original;
  const { contacts: editedContacts, ...newFields } = edited as Omit<ProfileDetails, "contacts"> & { contacts?: ProfileDetails["contacts"] };
  const changes: Partial<ProfileDetails> = Object.fromEntries(
    Object.entries(newFields).filter(([key, value]) => (oldFields[key as keyof typeof oldFields] ?? "") !== value),
  );
  if (after.contacts !== undefined
    && JSON.stringify(originalContacts ?? []) !== JSON.stringify(editedContacts ?? [])) {
    changes.contacts = editedContacts ?? [];
  }
  // Once structured address parts are edited, drop the legacy free-text address.
  const addressEdited = COMPANY_ADDRESS_FIELDS.some((key) => original[key] !== edited[key]);
  if (addressEdited && original.companyAddress) changes.companyAddress = "";
  return changes;
}

/** Whether saving would change anything. */
export function hasChanges(before: ProfileDetails, after: ProfileDetails): boolean {
  return Object.keys(profileChanges(before, after)).length > 0;
}
