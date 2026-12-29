import { describe, expect, it } from "vitest";
import { toLogOwner } from "@/app/routes/toLogOwner";
import type { Profile } from "@/models/account/Profile";
import { displayName, findProfileProblem, formatCompanyAddress, isProfileComplete, profileChanges, tidyDetails, toggleWeekday } from "@/rules/account/profileRules";

const profile: Profile = {
  id: "1",
  googleName: "Somchai",
  email: "somchai@example.com",
  internshipStart: "2026-11-02",
  internshipEnd: "2027-03-05",
  prefix: "นาย",
  firstName: "สมชาย",
  lastName: "ใจดี",
  studentId: "6512345678",
};

describe("internship period", () => {
  it.each([
    [{}, null],
    [{ internshipEnd: "2026-11-02" }, null],
    [{ internshipEnd: "2026-11-01" }, "end-before-start"],
    [{ internshipStart: "" }, "missing-period"],
  ])("with %j has problem %j", (changes, expected) => {
    expect(findProfileProblem({ ...profile, ...changes })).toBe(expected);
  });
});

describe("display name", () => {
  it.each([
    [{}, "นาย สมชาย ใจดี"],
    [{ prefix: "", lastName: "" }, "สมชาย"],
    [{ firstName: "", lastName: "" }, "Somchai"],
    [{ firstName: "", lastName: "", googleName: "" }, "somchai@example.com"],
  ])("with %j is %j", (changes, expected) => {
    expect(displayName({ ...profile, ...changes })).toBe(expected);
  });
});

it("saves only the editable details, without spaces around them", () => {
  const details = tidyDetails({ ...profile, firstName: " สมชาย " });

  expect(details.firstName).toBe("สมชาย");
  expect(details).not.toHaveProperty("email");
});

describe("working days", () => {
  it("treats the default as unchanged but allows restoring it after a custom schedule", () => {
    expect(toLogOwner(profile)?.workingDays).toBe("12345");
    expect(profileChanges(profile, { ...profile, firstName: "ใหม่" })).toEqual({ firstName: "ใหม่" });
    const confirmed = { ...profile, workingDays: "12345" };
    expect(profileChanges(profile, confirmed)).toEqual({});
    expect(profileChanges({ ...profile, workingDays: "23456" }, confirmed)).toEqual({ workingDays: "12345" });
    expect(profileChanges(confirmed, { ...confirmed, companyTh: "Test" })).toEqual({ companyTh: "Test" });
    expect(toLogOwner({ ...profile, workingDays: "23456" })?.workingDays).toBe("23456");
  });

  it("keeps weekday digits sorted and unique", () => {
    expect(toggleWeekday("12345", 1)).toBe("2345");
    expect(toggleWeekday("2345", 6)).toBe("23456");
    expect(toggleWeekday("23456", 0)).toBe("023456");
  });

  it.each(["", "11", "21", "7", "abc"])("rejects %j without requiring setup again", (workingDays) => {
    const details = { ...profile, workingDays };
    expect(findProfileProblem(details)).toBe("invalid-working-days");
    expect(isProfileComplete(details)).toBe(true);
  });
});

it("sends only edited address parts, including an intentional clear", () => {
  const before = { ...profile, companyAddress: "เดิม", companySoi: "4", companyPostcode: "10110" };
  expect(profileChanges(before, { ...before, companySoi: "", companyRoad: "  สุขุมวิท  " }))
    .toEqual({ companySoi: "", companyRoad: "สุขุมวิท", companyAddress: "" });
  expect(profileChanges(before, { ...before, firstName: "ใหม่" })).toEqual({ firstName: "ใหม่" });
});

it("joins company address parts in printed order without the separately printed postcode", () => {
  expect(formatCompanyAddress({
    ...profile,
    companyAddressNo: " 12/5 ", companyRoad: "สุขุมวิท", companySoi: "",
    companySubdistrict: "คลองเตย", companyDistrict: "วัฒนา",
    companyProvince: "กรุงเทพฯ", companyPostcode: "10110",
  })).toBe("12/5 สุขุมวิท คลองเตย วัฒนา กรุงเทพฯ");
  expect(formatCompanyAddress({ ...profile, companyAddress: "เดิม" })).toBe("");
});
