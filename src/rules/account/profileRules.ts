import { INTERNSHIP_FIELDS, type Profile, type ProfileDetails } from "@/models/account/Profile";
import type { ProfileProblem } from "@/models/account/ProfileProblem";

/** Longest text allowed in each personal detail. */
export const MAX_LENGTHS = { prefix: 30, firstName: 100, lastName: 100, studentId: 30 };

/** Only the internship period is required; personal details are optional. */
export function findProfileProblem(details: ProfileDetails): ProfileProblem | null {
  const { internshipStart, internshipEnd } = details;
  if (!internshipStart || !internshipEnd) return "missing-period";
  // Dates in this format sort in calendar order.
  return internshipEnd < internshipStart ? "end-before-start" : null;
}

export function isProfileComplete(profile: ProfileDetails): boolean {
  return findProfileProblem(profile) === null;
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
  };
}

/** Send only intentional changes, including explicit clears. */
export function profileChanges(before: ProfileDetails, after: ProfileDetails): Partial<ProfileDetails> {
  const original = tidyDetails(before);
  const edited = tidyDetails(after);
  return Object.fromEntries(
    Object.entries(edited).filter(([key, value]) => (original[key as keyof ProfileDetails] ?? "") !== value),
  );
}

/** Whether saving would change anything. */
export function hasChanges(before: ProfileDetails, after: ProfileDetails): boolean {
  return Object.keys(profileChanges(before, after)).length > 0;
}
