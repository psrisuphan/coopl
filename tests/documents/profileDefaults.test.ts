import { expect, it } from "vitest";
import type { FormId } from "@/models/documents/FormId";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { clearedValues, defaultValues, layoutForm } from "@/rules/documents/formLayout";
import { documentStudent, logDefaults } from "@/app/routes/profileDefaults";
import type { ProfileContact } from "@/shared/models/ProfileContact";

function contact(
  id: string, name: string, position: string, extra: Partial<ProfileContact> = {},
): ProfileContact {
  return {
    id, sameAsCompanyAddress: false, name, position,
    department: "", phone: "", fax: "", email: "", address: "", postcode: "",
    ...extra,
  };
}

const profile = {
  internshipStart: "2026-01-01", internshipEnd: "2026-04-01",
  prefix: "", firstName: "", lastName: "", studentId: "",
  companyTh: "บริษัท ตัวอย่าง", companyEn: "Example", companyAddress: "กรุงเทพฯ",
  companyAddressNo: "12/5", companyRoad: "สุขุมวิท", companySoi: "11",
  companySubdistrict: "คลองเตย", companyDistrict: "วัฒนา", companyProvince: "กรุงเทพฯ",
  companyPostcode: "10110",
  jobPosition: "นิสิต", academicYear: "2569", workingHours: "08:30-17:30",
  semester: "2", department: "ไอที",
  contacts: [
    contact("c-sup", "สมชาย", "หัวหน้า", { department: "ไอที", phone: "081-111-1111" }),
    contact("c-adv", "อาจารย์", "อาจารย์ที่ปรึกษา", { sameAsCompanyAddress: true }),
  ],
};

const company = profile.companyTh;
const address = {
  addr_no: "12/5", addr_road: "สุขุมวิท", addr_soi: "11",
  addr_subdistrict: "คลองเตย", addr_district: "วัฒนา", addr_province: "กรุงเทพฯ",
  addr_postcode: "10110",
};
const expected: Record<FormId, Record<string, string>> = {
  pt01: {
    name_th: company, name_en: "Example",
    address: "12/5 สุขุมวิท 11 คลองเตย วัฒนา กรุงเทพฯ", postcode: "10110",
  },
  pt03: { company },
  pt04: {
    company_th: company, company_en: "Example", ...address, job_position: "นิสิต",
  },
  pt05: { company },
  pt06: { company, ...address },
  pt07: { company },
  pt08: { company },
  pt09: { company },
};

for (const id of Object.keys(expected) as FormId[]) {
  it(`keeps ${id} blank when profile defaults arrive after clearing`, () => {
    const form = bundledFormRepository.getForm(id);
    const cleared = clearedValues(form);
    const student = { ...documentStudent(profile), name: "สมชาย", studentId: "123" };
    const defaults = defaultValues(form, student);
    expect(Object.keys(defaults).every((key) => key in cleared)).toBe(true);
    const values = { ...defaults, ...cleared };
    expect(Object.values(values).every((value) => value === "")).toBe(true);
    expect(layoutForm(form, values).texts).toEqual([]);
  });

  it(`fills only matching fields on ${id}`, () => {
    const form = bundledFormRepository.getForm(id);
    expect(defaultValues(form)).toEqual({});
    const values = defaultValues(form, documentStudent(profile));
    expect(values).toEqual(expected[id]);
    expect(layoutForm(form, values).problems).toEqual({});
  });
}

it("keeps supervisor and advisor fields for the person picker without auto-selecting", () => {
  const student = documentStudent(profile);
  expect(student.contacts?.[0]).toEqual(profile.contacts[0]);
  expect(student.contacts?.[1]).toMatchObject({
    id: "c-adv",
    sameAsCompanyAddress: true,
    address: "12/5 สุขุมวิท 11 คลองเตย วัฒนา กรุงเทพฯ",
    postcode: "10110",
  });
  expect(defaultValues(bundledFormRepository.getForm("pt01"), student)).not.toHaveProperty("ad_name");
  expect(defaultValues(bundledFormRepository.getForm("pt09"), student)).not.toHaveProperty("advisor_name");
});

it("keeps PT-02 supervisor blank until chosen and uses normal hours", () => {
  expect(logDefaults({ ...profile, companyTh: "" })).toEqual({
    name: "", studentId: "", year: "2569", workplace: "Example",
    supervisor: "", position: "", hours: "08:30-17:30",
  });
});

it("uses a legacy free-text address only when every structured address part is blank", () => {
  const legacy = {
    ...profile,
    companyAddress: "ที่อยู่เดิม",
    companyAddressNo: "", companyRoad: "", companySoi: "",
    companySubdistrict: "", companyDistrict: "", companyProvince: "",
  };
  expect(documentStudent(legacy).companyAddress).toBe("ที่อยู่เดิม");
  expect(documentStudent(profile).companyAddress).toBe("12/5 สุขุมวิท 11 คลองเตย วัฒนา กรุงเทพฯ");
});

it.each(["pt04", "pt06"] as const)("leaves unknown %s parts blank even with a saved free-text address", id => {
  const student = documentStudent({ ...profile, companySoi: "", companyRoad: undefined });
  const values = defaultValues(bundledFormRepository.getForm(id), student);
  expect(values).not.toHaveProperty("addr_soi");
  expect(values).not.toHaveProperty("addr_road");
  expect(values.addr_postcode).toBe("10110");
});

it("keeps PT-06 address edits and explicit clears separate from the PT-04 defaults", () => {
  const student = documentStudent(profile);
  const form = bundledFormRepository.getForm("pt06");
  const edited = { ...defaultValues(form, student), addr_soi: "", addr_road: "พระราม 4" };
  const { texts, problems } = layoutForm(form, edited);
  expect(problems).toEqual({});
  expect(texts.map(text => text.text)).toContain("พระราม 4");
  expect(texts.map(text => text.text)).not.toContain("11");
  expect(defaultValues(bundledFormRepository.getForm("pt04"), student)).toMatchObject(address);
});
