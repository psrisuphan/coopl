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
