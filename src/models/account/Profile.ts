export const INTERNSHIP_FIELDS = [
  "companyTh",
  "companyEn",
  /** Legacy free-text address, read only as a fallback for older profiles. */
  "companyAddress",
  "companyAddressNo",
  "companyRoad",
  "companySoi",
  "companySubdistrict",
  "companyDistrict",
  "companyProvince",
  "companyPostcode",
  "department",
  "jobPosition",
  "supervisorName",
  "supervisorPosition",
  "academicYear",
  "semester",
  "advisorName",
  "workingHours",
  "workingDays",
] as const;

export type InternshipDetails = Partial<Record<(typeof INTERNSHIP_FIELDS)[number], string>>;

/** The part of a profile that its owner can edit. Dates are "YYYY-MM-DD". */
export interface ProfileDetails extends InternshipDetails {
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
