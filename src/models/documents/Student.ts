/** What we know about the student who is signed in. */
export interface Student {
  name: string;
  studentId: string;
  company?: string;
  companyTh?: string;
  companyEn?: string;
  companyAddress?: string;
  companyPostcode?: string;
  jobPosition?: string;
  supervisorName?: string;
  supervisorPosition?: string;
  advisorName?: string;
}
