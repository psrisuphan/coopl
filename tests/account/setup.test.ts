import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { InternshipPrompt } from "@/features/account/profile/InternshipPrompt";
import { ProfileDialog } from "@/features/account/profile/ProfileDialog";
import { SetupForm } from "@/features/account/profile/ProfileForm";
import type { SignedInAccount } from "@/models/account/Account";

const account: SignedInAccount = {
  status: "signed-in", userId: "user",
  profile: {
    id: "profile", email: "test@example.invalid", googleName: "Student",
    prefix: "", firstName: "Existing", lastName: "", studentId: "",
    internshipStart: "", internshipEnd: "", companyTh: "Company",
  },
  signIn: vi.fn(), signingIn: false, signOut: vi.fn(), saveProfile: vi.fn(),
};

it("asks only for dates and agreement during setup", () => {
  const html = renderToStaticMarkup(createElement(SetupForm, { account }));
  expect(html.match(/type="date"/g)).toHaveLength(2);
  expect(html.match(/<input /g)).toHaveLength(3);
  expect(html).toContain('type="checkbox"');
  expect(html).toContain("นโยบายการเก็บข้อมูล");
  expect(html).not.toContain("Existing");
  expect(html).not.toContain("Company");
});

it("explains document autofill and lets students defer company details", () => {
  const student = { ...account, profile: { ...account.profile, companyTh: "" } };
  const html = renderToStaticMarkup(createElement(InternshipPrompt, { account: student }));
  expect(html).toContain("ระบบจะเติมให้ในเอกสารที่เกี่ยวข้อง");
  expect(html).toContain("เพิ่มข้อมูลบริษัท");
  expect(html).toContain("ไว้ทีหลัง");
});

it("shows the default workweek in settings without a confirmation step or schedule prompt", () => {
  const returning = {
    ...account,
    profile: { ...account.profile, internshipStart: "2027-01-04", internshipEnd: "2027-01-17" },
  };
  const html = renderToStaticMarkup(createElement(ProfileDialog, { account: returning, onClose: vi.fn() }));
  expect(html.match(/type="checkbox"/g)).toHaveLength(7);
  expect(html.match(/checked=""/g)).toHaveLength(5);
  expect(html).not.toContain("ยืนยัน");
  expect(renderToStaticMarkup(createElement(InternshipPrompt, { account: returning }))).toBe("");
});

it("shows one profile section at a time with a section menu", () => {
  const returning = {
    ...account,
    profile: { ...account.profile, internshipStart: "2027-01-04", internshipEnd: "2027-01-17" },
  };
  const html = renderToStaticMarkup(createElement(ProfileDialog, { account: returning, onClose: vi.fn() }));
  for (const tab of ["ช่วงฝึกงาน", "ข้อมูลส่วนตัว", "สถานประกอบการ", "ผู้เกี่ยวข้อง", "การศึกษา"]) {
    expect(html).toContain(`>${tab}<`);
  }
  expect(html).toContain('aria-label="หัวข้อโปรไฟล์"');
  expect(html).toContain('aria-current="true"');
  expect(html).not.toContain("ที่อยู่สถานประกอบการ");
});

it("shows the structured company address directly without the duplicate free-text field", () => {
  const returning = {
    ...account,
    profile: {
      ...account.profile,
      internshipStart: "2027-01-04", internshipEnd: "2027-01-17",
      companyAddress: "legacy free text", companyAddressNo: "12/5",
      companyRoad: "สุขุมวิท", companySoi: "11", companySubdistrict: "คลองเตย",
      companyDistrict: "วัฒนา", companyProvince: "กรุงเทพฯ", companyPostcode: "10110",
    },
  };
  const html = renderToStaticMarkup(createElement(ProfileDialog, {
    account: returning, focusCompany: true, onClose: vi.fn(),
  }));
  expect(html.match(/ที่อยู่สถานประกอบการ/g)).toHaveLength(1);
  expect(html).not.toContain("legacy free text");
  expect(html).not.toContain("<details");
  for (const label of ["เลขที่", "ถนน", "ซอย", "ตำบล/แขวง", "อำเภอ/เขต", "จังหวัด", "รหัสไปรษณีย์"]) {
    expect(html).toContain(label);
  }
});
