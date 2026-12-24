/** The part of a profile that its owner can edit. Dates are "YYYY-MM-DD". */
export interface ProfileDetails {
  internshipStart: string;
  internshipEnd: string;
  prefix: string;
  firstName: string;
  lastName: string;
  studentId: string;
}

export interface Profile extends ProfileDetails {
  id: string;
  /** From the Google account. */
  googleName: string;
  email: string;
}

/** Longest text allowed in each personal detail. */
export const MAX_LENGTHS = { prefix: 30, firstName: 100, lastName: 100, studentId: 30 };

export type ProfileProblem = "missing-period" | "end-before-start";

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
  return studentName(profile) || profile.googleName || profile.email;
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
  };
}
