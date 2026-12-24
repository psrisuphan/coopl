import { describe, expect, it } from "vitest";
import {
  addDays,
  addMonths,
  daysBetween,
  monthRange,
  today,
  weekdayOf,
  weekStart,
} from "@/shared/lib/days";
import {
  formatThaiDate,
  formatThaiDateWithWeekday,
  formatThaiMonth,
} from "@/shared/lib/thaiDate";

describe("days", () => {
  it("crosses months, years and leap days", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(daysBetween("2026-12-30", "2027-01-02")).toHaveLength(4);
  });

  it("knows the week starts on Sunday", () => {
    expect(weekdayOf("2026-12-25")).toBe(5);
    expect(weekStart("2026-12-25")).toBe("2026-12-20");
    expect(weekStart("2026-12-20")).toBe("2026-12-20");
  });

  it("moves between months", () => {
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(monthRange("2027-02")).toEqual({ start: "2027-02-01", end: "2027-02-28" });
  });

  it("uses the date in Thailand, not the browser's", () => {
    expect(today(new Date("2026-12-24T16:59:59Z"))).toBe("2026-12-24");
    expect(today(new Date("2026-12-24T17:00:00Z"))).toBe("2026-12-25");
  });
});

describe("Thai dates", () => {
  it.each([
    ["2026-01-05", "5 มกราคม 2569"],
    ["2025-12-31", "31 ธันวาคม 2568"],
    ["", ""],
    ["not a date", ""],
  ])("%j is printed as %j", (day, expected) => {
    expect(formatThaiDate(day)).toBe(expected);
  });

  it("names the weekday and the month", () => {
    expect(formatThaiDateWithWeekday("2026-12-25")).toBe("วันศุกร์ที่ 25 ธันวาคม 2569");
    expect(formatThaiMonth("2026-12")).toBe("ธันวาคม 2569");
  });
});
