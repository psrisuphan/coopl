import { expect, it } from "vitest";
import type { Entry } from "@/models/dailyLog/Entry";
import { previousWorkEntry, toEntryMap } from "@/rules/dailyLog/entries";

const friday: Entry = { day: "2027-01-08", status: "working", note: "ออกแบบ\nหน้าหลัก" };
const saturday = { ...friday, day: "2027-01-09", note: "แก้ไขแบบ" };
const monday = { ...friday, day: "2027-01-11", note: "" };

it("offers Friday's task on Monday, excluding the edited date and later entries", () => {
  const entries = toEntryMap([friday, { ...monday, note: "today" }, { ...saturday, day: "2027-01-12" }]);
  expect(previousWorkEntry(entries, monday)).toEqual(friday);
  expect(previousWorkEntry(entries, { ...friday, note: "" })).toBeUndefined();
});

it("uses the most recent actual shift across gaps, leave, holidays and blank notes", () => {
  const entries = toEntryMap([
    saturday, friday,
    { ...monday, status: "leave", note: "ลา" },
    { ...monday, day: "2027-01-12", status: "public_holiday", note: "หยุด" },
    { ...monday, day: "2027-01-13", note: "  " },
  ]);
  expect(previousWorkEntry(entries, { ...monday, day: "2027-01-19" })).toEqual(saturday);
});

it("does not offer to replace a draft or fill a non-working day", () => {
  const entries = toEntryMap([friday]);
  expect(previousWorkEntry(entries, { ...monday, note: "draft" })).toBeUndefined();
  expect(previousWorkEntry(entries, { ...monday, status: "leave" })).toBeUndefined();
  expect(previousWorkEntry(entries, { ...monday, status: "public_holiday" })).toBeUndefined();
});
