import { describe, expect, it } from "vitest";
import holidays from "@/data/dailyLog/holidays.json";
import type { Entry } from "@/models/dailyLog/Entry";
import { dayKind, internshipWeeks, reservePeriod } from "@/rules/dailyLog/calendar";
import { describeWeek } from "@/rules/dailyLog/calendarWeek";
import { countWeeks, measureProgress } from "@/rules/dailyLog/internship";
import { selectLogRows } from "@/rules/documents/logForm";
import { entriesInRange, toEntryMap } from "@/rules/dailyLog/entries";
import { summarizeProgress } from "@/rules/dailyLog/progressSummary";
import { holidayName } from "@/rules/dailyLog/workdays";
import { daysBetween, monthRange, monthWeeks, today } from "@/shared/lib/days";

const entry = (day: string, status: Entry["status"] = "working"): Entry => ({
  day,
  status,
  note: "",
});

describe("calendar weeks", () => {
  it("covers a month with full weeks", () => {
    const weeks = monthWeeks("2026-12");

    expect(weeks[0]?.[0]).toBe("2026-11-29");
    expect(weeks.at(-1)?.at(-1)).toBe("2027-01-02");
    expect(weeks.every((week) => week.length === 7)).toBe(true);
  });

  const period = { start: "2026-12-16", end: "2027-01-15" };
  function weeksFor(range = period, saved: Entry[] = []) {
    const entries = toEntryMap(saved);
    return internshipWeeks(range).map((week) =>
      describeWeek(week, entries, range, reservePeriod(range)),
    );
  }

  it("displays seven rows while keeping five official weeks and fourteen reserve days", () => {
    const weeks = weeksFor();
    const days = weeks.flatMap((week) => week.days);
    expect(countWeeks(period)).toBe(5);
    expect(weeks).toHaveLength(7);
    expect(days[0]).toMatchObject({ day: "2026-12-13", isOutside: true });
    expect(days.at(-1)).toMatchObject({ day: "2027-01-30", isOutside: true, isReserve: false });
    const reserve = days.filter((day) => day.isReserve);
    expect(reserve.map((day) => day.day)).toEqual(daysBetween("2027-01-16", "2027-01-29"));
    expect(reserve.every((day) => !day.isOutside && day.description.includes("ช่วงสำรอง"))).toBe(true);
    expect(days.filter((day) => day.reserveBoundary)).toEqual([reserve[0]]);
    expect(weeks.slice(-2).map((week) => week.summary)).toEqual(["ช่วงสำรอง", "ช่วงสำรอง"]);
  });

  it("limits the first and last weekly quotas to official dates, including recorded days off", () => {
    const range = { ...period, end: "2026-12-30" };
    const weeks = weeksFor(range, [
      entry("2026-12-14"), entry("2026-12-17"), entry("2026-12-27"), entry("2026-12-31"),
    ]);
    expect(weeks[0]?.summary).toBe("บันทึกแล้ว 1/2 วัน");
    expect(weeks[2]?.summary).toBe("บันทึกแล้ว 1/4 วัน");
    const reserve = weeks.flatMap((week) => week.days).filter((day) => day.isReserve);
    expect(reserve.map((day) => day.day)).toEqual(daysBetween("2026-12-31", "2027-01-13"));
    expect(reserve[0]).toMatchObject({ isRecorded: true, kind: "working" });
    expect(reserve[1]?.kind).toBe("holiday");
  });

  it("adds exactly two full reserve rows after a Saturday", () => {
    const weeks = weeksFor({ ...period, end: "2027-01-16" });
    expect(weeks.slice(-2).flatMap((week) => week.days).every((day) => day.isReserve)).toBe(true);
    expect(weeks.at(-1)?.days.at(-1)?.day).toBe("2027-01-30");
    expect(weeks.at(-3)?.days.some((day) => day.isReserve)).toBe(false);
  });

  it("moves the boundary on extension without duplicating or losing a saved shift", () => {
    const day = "2027-01-18";
    const saved = { ...entry(day), note: "Extra shift" };
    const entries = toEntryMap([saved]);
    const extended = { ...period, end: "2027-01-20" };
    const records = [{ day, working: true, description: saved.note }];
    const rows = (range: typeof period) => selectLogRows(records, range.start, range.end, "", {});

    expect(measureProgress(period, entries, day)).toEqual(measureProgress(period, new Map(), day));
    expect(rows(period)).toHaveLength(0);
    expect(rows({ ...period, end: day })).toHaveLength(1);
    expect(reservePeriod(extended)).toEqual({ start: "2027-01-21", end: "2027-02-03" });
    expect(measureProgress(extended, entries, day).recordedDays).toBe(1);
    expect(weeksFor(extended, [saved])[5]?.summary).toBe("บันทึกแล้ว 1/3 วัน");
    expect(rows(extended).map((row) => row.description)).toEqual([saved.note]);
    expect(rows(period)).toHaveLength(0);
    const january = monthWeeks("2027-01").flatMap((week) =>
      describeWeek(week, entries, monthRange("2027-01")).days,
    );
    expect(january.some((date) => date.isReserve || date.reserveBoundary)).toBe(false);
    expect(january.find((date) => date.day === day)?.text).toBe(saved.note);
  });
});

describe("the look of a day", () => {
  const entries = toEntryMap([entry("2026-12-10", "working")]);

  it.each([
    ["2026-12-10", "working"], // a holiday that the user recorded as work
    ["2026-12-07", "holiday"],
    ["2026-12-12", "day-off"],
    ["2026-12-11", "unrecorded"],
  ])("%s is %s", (day, expected) => {
    expect(dayKind(day, entries)).toBe(expected);
  });
});

it("limits a range only by the bounds that are set", () => {
  const entries = toEntryMap([entry("2026-12-03"), entry("2026-12-01"), entry("2026-12-02")]);
  const days = (start: string, end: string) =>
    entriesInRange(entries, start, end).map(({ day }) => day);

  expect(days("", "")).toEqual(["2026-12-01", "2026-12-02", "2026-12-03"]);
  expect(days("2026-12-02", "")).toEqual(["2026-12-02", "2026-12-03"]);
  expect(days("", "2026-12-02")).toEqual(["2026-12-01", "2026-12-02"]);
});

describe("holidays", () => {
  it("does not treat Children's Day as a day off", () => {
    expect(holidayName("2027-01-09")).toBeUndefined();
  });

  it("still covers next year (if not, run scripts/update_holidays.py)", () => {
    const nextYear = Number(today().slice(0, 4)) + 1;

    expect(Object.keys(holidays).some((day) => day.startsWith(`${nextYear}-`))).toBe(true);
  });
});

describe("home progress", () => {
  const period = { start: "2026-12-01", end: "2026-12-10" };

  it.each([["2026-11-30", 0], ["2026-12-11", 100]] as const)(
    "ignores a saved day outside the internship on %s",
    (day, percent) => {
      const summary = summarizeProgress(period, toEntryMap([entry(day)]), day);
      expect(summary.elapsedPercent).toBe(percent);
      expect(summary.recordedDays).toBe(0);
      expect(summary.today.tone).toBe("off");
    },
  );

  it("distinguishes time elapsed from the number of saved entries", () => {
    const day = "2026-12-05";
    const summary = summarizeProgress(period, toEntryMap([entry(day)]), day);
    expect(summary.elapsedPercent).toBe(50);
    expect(summary.recordedDays).toBe(1);
    expect(summary.today.tone).toBe("done");
  });
});
