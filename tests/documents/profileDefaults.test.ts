import { expect, it } from "vitest";
import type { FormId } from "@/models/documents/FormId";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { clearedValues, defaultValues, layoutForm } from "@/rules/documents/formLayout";
import { documentStudent, logDefaults } from "@/app/routes/profileDefaults";

const profile = {
  internshipStart: "2026-01-01", internshipEnd: "2026-04-01",
  prefix: "", firstName: "", lastName: "", studentId: "",
  companyTh: "บริษัท ตัวอย่าง", companyEn: "Example", companyAddress: "กรุงเทพฯ",
  companyAddressNo: "12/5", companyRoad: "สุขุมวิท", companySoi: "11",
  companySubdistrict: "คลองเตย", companyDistrict: "วัฒนา", companyProvince: "กรุงเทพฯ",
  companyPostcode: "10110", supervisorName: "สมชาย", supervisorPosition: "หัวหน้า",
  jobPosition: "นิสิต", academicYear: "2569", workingHours: "08:30-17:30",
  advisorName: "อาจารย์", semester: "2", department: "ไอที",
};

const company = profile.companyTh;
const supervisor = { supervisor_name: "สมชาย", supervisor_position: "หัวหน้า" };
const expected: Record<FormId, Record<string, string>> = {
  pt01: {
    name_th: company, name_en: "Example", address: "กรุงเทพฯ", postcode: "10110",
    ad_name: "สมชาย", ad_position: "หัวหน้า",
  },
  pt03: { company },
  pt04: {
    company_th: company, company_en: "Example", addr_postcode: "10110",
    addr_no: "12/5", addr_road: "สุขุมวิท", addr_soi: "11",
    addr_subdistrict: "คลองเตย", addr_district: "วัฒนา", addr_province: "กรุงเทพฯ",
    sup_name: "สมชาย", sup_position: "หัวหน้า", job_position: "นิสิต",
  },
  pt05: { company, ...supervisor },
  pt06: { company, ...supervisor, addr_postcode: "10110" },
  pt07: { company },
  pt08: { company },
  pt09: { company, advisor_name: "อาจารย์" },
};

for (const id of Object.keys(expected) as FormId[]) {
  it(`keeps ${id} blank when profile defaults arrive after clearing`, () => {
    const form = bundledFormRepository.getForm(id);
    const cleared = clearedValues(form);
    const student = { ...documentStudent(profile), name: "สมชาย", studentId: "123" };
    const defaults = defaultValues(form, student);
    expect(Object.keys(cleared).sort()).toEqual(Object.keys(defaults).sort());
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

it("uses the supervisor position and normal hours for PT-02", () => {
  expect(logDefaults({ ...profile, companyTh: "" })).toEqual({
    name: "", studentId: "", year: "2569", workplace: "Example",
    supervisor: "สมชาย", position: "หัวหน้า", hours: "08:30-17:30",
  });
});

it("leaves unknown PT-04 parts blank even with a saved free-text address", () => {
  const student = documentStudent({ ...profile, companySoi: "", companyRoad: undefined });
  const values = defaultValues(bundledFormRepository.getForm("pt04"), student);
  expect(values).not.toHaveProperty("addr_soi");
  expect(values).not.toHaveProperty("addr_road");
  expect(values.addr_postcode).toBe("10110");
});
