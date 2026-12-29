import type { ProfileDetails } from "@/models/account/Profile";
import type { LogDetails } from "@/models/documents/LogForm";
import type { Student } from "@/models/documents/Student";
import { formatCompanyAddress, studentName } from "@/rules/account/profileRules";

export function documentStudent(profile: ProfileDetails): Student {
  const companyAddress = formatCompanyAddress(profile) || profile.companyAddress || "";
  const contacts = (profile.contacts ?? []).map((contact) => contact.sameAsCompanyAddress
    ? { ...contact, address: companyAddress, postcode: profile.companyPostcode ?? "" }
    : contact);
  return {
    name: studentName(profile),
    studentId: profile.studentId,
    company: profile.companyTh || profile.companyEn,
    companyTh: profile.companyTh,
    companyEn: profile.companyEn,
    companyAddress,
    companyAddressNo: profile.companyAddressNo,
    companyRoad: profile.companyRoad,
    companySoi: profile.companySoi,
    companySubdistrict: profile.companySubdistrict,
    companyDistrict: profile.companyDistrict,
    companyProvince: profile.companyProvince,
    companyPostcode: profile.companyPostcode,
    jobPosition: profile.jobPosition,
    contacts,
  };
}

export function logDefaults(profile: ProfileDetails): LogDetails {
  const student = documentStudent(profile);
  return {
    name: student.name,
    studentId: student.studentId,
    year: profile.academicYear ?? "",
    workplace: student.company ?? "",
    supervisor: "",
    position: "",
    hours: profile.workingHours ?? "",
  };
}
