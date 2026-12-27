import { describe, expect, it } from "vitest";
import holidays from "@/data/dailyLog/holidays.json";
import type { Entry } from "@/models/dailyLog/Entry";
import { dayKind, internshipWeeks } from "@/rules/dailyLog/calendar";
import { entriesInRange, toEntryMap } from "@/rules/dailyLog/entries";
import { summarizeProgress } from "@/rules/dailyLog/progressSummary";
import { holidayName } from "@/rules/dailyLog/workdays";
import { monthWeeks, today } from "@/shared/lib/days";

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

  it("covers the internship with full weeks", () => {
    const weeks = internshipWeeks({ start: "2026-12-16", end: "2027-01-15" });

    expect(weeks).toHaveLength(5);
    expect(weeks[0]?.[0]).toBe("2026-12-13");
    expect(weeks.at(-1)?.at(-1)).toBe("2027-01-16");
  });
});

describe("the look of a day", () => {
  const entries = toEntryMap([entry("2026-12-10", "working")]);

  it.each([
    ["2026-12-10", "working"], // a holiday that the user recorded as work
    ["2026-12-07", "holiday"],
    ["2026-12-12", "weekend"],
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
