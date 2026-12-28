import { expect, it } from "vitest";
import { dayKind, reservePeriod } from "@/rules/dailyLog/calendar";
import { describeWeek } from "@/rules/dailyLog/calendarWeek";
import { countStatuses, entriesInRange, toEntryMap } from "@/rules/dailyLog/entries";
import { summarizeProgress } from "@/rules/dailyLog/progressSummary";
import { isWorkday, summarizeRecording } from "@/rules/dailyLog/workdays";
import { daysBetween, weekFrom } from "@/shared/lib/days";

const period = { start: "2027-01-04", end: "2027-01-17" };
const schedule = "23456";
const empty = new Map();
const days = daysBetween(period.start, period.end);

it.each([
  ["2027-01-03", 0, 10],
  ["2027-01-04", 0, 10],
  ["2027-01-08", 4, 6],
  ["2027-01-09", 5, 5],
  ["2027-01-11", 5, 5],
  ["2027-01-16", 10, 0],
  ["2027-01-18", 10, 0],
] as const)("counts scheduled days through %s and only future shifts as remaining", (day, elapsed, left) => {
  const progress = summarizeProgress(period, empty, day, schedule);
  expect(progress).toMatchObject({
    elapsedWorkdays: elapsed, remainingWorkdays: left, totalWorkdays: 10, workdayPercent: elapsed * 10,
  });
  expect(progress.elapsedPercent).toBe(summarizeProgress(period, empty, day).elapsedPercent);
});

it("includes both endpoints, excludes public holidays and handles zero scheduled days", () => {
  const day = "2027-01-01";
  expect(isWorkday(day, "0123456")).toBe(false);
  expect(summarizeProgress({ start: day, end: day }, empty, day, "5")).toMatchObject({
    totalWorkdays: 0, workdayPercent: null, remainingWorkdays: 0, today: { tone: "off" },
  });
  const sunday = "2027-01-03";
  expect(summarizeProgress({ start: sunday, end: sunday }, empty, sunday, "0")).toMatchObject({
    totalWorkdays: 1, workdayPercent: 100, remainingWorkdays: 0,
  });
});

it("uses the same pattern for the calendar, today's hint and a partial week's quota", () => {
  expect(dayKind("2027-01-04", empty, schedule)).toBe("day-off");
  expect(dayKind("2027-01-09", empty, schedule)).toBe("unrecorded");
  expect(summarizeProgress(period, empty, "2027-01-04", schedule).today.tone).toBe("off");
  expect(summarizeProgress(period, empty, "2027-01-09", schedule).today.tone).toBe("todo");
  const short = { ...period, end: "2027-01-08" };
  const week = describeWeek(weekFrom("2027-01-03"), empty, short, reservePeriod(short), schedule);
  expect(week.summary).toBe("บันทึกแล้ว 0/4 วัน");
  expect(week.days[1]?.description).toContain("วันหยุดตามตาราง");
  expect(week.days[6]).toMatchObject({ isDayOff: false, isReserve: true });
});

it("recalculates past weeks while preserving actual entries, reports and days remaining", () => {
  const entries = toEntryMap([
    { day: "2027-01-04", status: "working", note: "Extra Monday" },
    { day: "2027-01-09", status: "leave", note: "" },
    { day: "2027-01-18", status: "working", note: "Reserve" },
  ]);
  expect(summarizeRecording(days, entries, schedule)).toEqual({ recorded: 2, total: 11 });
  expect(summarizeRecording(days, entries, "1")).toEqual({ recorded: 2, total: 3 });
  expect(summarizeProgress(period, entries, "2027-01-04", schedule)).toMatchObject({
    recordedDays: 2, remainingWorkdays: 10, today: { tone: "done" },
  });
  expect(dayKind("2027-01-04", entries, schedule)).toBe("working");
  expect(entriesInRange(entries, "", "")).toHaveLength(3);
  expect(countStatuses(days, entries).map(({ count }) => count)).toEqual([1, 1, 0]);
});
