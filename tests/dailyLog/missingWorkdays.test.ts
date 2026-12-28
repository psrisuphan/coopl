import { expect, it } from "vitest";
import { toEntryMap, withEntry } from "@/rules/dailyLog/entries";
import { missingWorkdays } from "@/rules/dailyLog/internship";

const period = { start: "2027-01-01", end: "2027-01-09" };
const empty = toEntryMap([]);

it("excludes today, future dates, public holidays and days off", () => {
  expect(missingWorkdays(period, empty, "2026-12-31")).toEqual([]);
  expect(missingWorkdays(period, empty, "2027-01-05")).toEqual(["2027-01-04"]);
});

it("uses the student's schedule and stops at the official end even after reserve weeks", () => {
  expect(missingWorkdays(period, empty, "2027-02-01", "26")).toEqual([
    "2027-01-02", "2027-01-05", "2027-01-09",
  ]);
});

it("counts leave and holiday records and clears the last gap after a save", () => {
  const entries = toEntryMap([
    { day: "2027-01-04", status: "leave", note: "" },
    { day: "2027-01-05", status: "public_holiday", note: "" },
  ]);
  expect(missingWorkdays(period, entries, "2027-01-07")).toEqual(["2027-01-06"]);
  const saved = withEntry(entries, { day: "2027-01-06", status: "working", note: "" });
  expect(missingWorkdays(period, saved, "2027-01-07")).toEqual([]);
});
