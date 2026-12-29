import type { ProfileContact } from "@/shared/models/ProfileContact";

/** What we know about the student who is signed in. */
export interface Student {
  name: string;
  studentId: string;
  company?: string;
  companyTh?: string;
  companyEn?: string;
  companyAddress?: string;
  companyAddressNo?: string;
  companyRoad?: string;
  companySoi?: string;
  companySubdistrict?: string;
  companyDistrict?: string;
  companyProvince?: string;
  companyPostcode?: string;
  jobPosition?: string;
  contacts?: ProfileContact[];
}
