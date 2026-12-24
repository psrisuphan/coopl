import { describe, expect, it } from "vitest";
import type { Profile } from "@/features/account/models/Profile";
import {
  displayName,
  findProfileProblem,
  tidyDetails,
} from "@/features/account/rules/profileRules";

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
