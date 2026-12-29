import { expect, it } from "vitest";
import { canCopyNote, copyTargets } from "@/rules/dailyLog/copyNote";
import { toEntryMap } from "@/rules/dailyLog/entries";

const source = { day: "2026-12-29", status: "working", note: "ทดสอบ" } as const;

it("offers only unchanged saved work notes", () => {
  expect(canCopyNote(source, { ...source, issues: "", startTime: "", endTime: "" })).toBe(true);
  expect(canCopyNote(undefined, source)).toBe(false);
  for (const change of [{ issues: "new" }, { startTime: "09:00" }, { endTime: "18:00" },
    { note: "draft" }, { status: "leave" as const }]) {
    expect(canCopyNote(source, { ...source, ...change })).toBe(false);
  }
  const blank = { ...source, note: " " };
  expect(canCopyNote(blank, blank)).toBe(false);
  const leave = { ...source, status: "leave" as const };
  expect(canCopyNote(leave, leave)).toBe(false);
});

it("respects inclusive dates, custom workdays, Thai holidays and every recorded status", () => {
  const period = { start: "2026-12-26", end: "2027-01-05" };
  const entries = toEntryMap([
    source,
    { ...source, day: "2026-12-30", note: "" },
    { ...source, day: "2027-01-02", status: "leave" },
    { ...source, day: "2026-12-28", status: "public_holiday" },
  ]);
  expect([...copyTargets({ period, workingDays: "23456" }, entries)])
    .toEqual(["2026-12-26", "2027-01-05"]);
  expect([...copyTargets({ period, workingDays: "12345" }, entries)])
    .toEqual(["2027-01-04", "2027-01-05"]);
});
