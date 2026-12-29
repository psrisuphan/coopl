import { expect, it } from "vitest";
import {
  formatDate, formatDateRange, formatDateWithWeekday, formatMonth, formatShortDate,
  formatYear, monthNames, shortMonthNames, shortWeekdayName, shortWeekdayNames,
  weekdayName, weekdayNames,
} from "@/shared/lib/localDate";

it("shows dates in Thai Buddhist Era or English Gregorian", () => {
  expect(formatDate("2026-01-05", "th")).toBe("5 มกราคม 2569");
  expect(formatDate("2026-01-05", "en")).toBe("5 January 2026");
  expect(formatShortDate("2026-01-05", "th")).toBe("5 ม.ค.");
  expect(formatShortDate("2026-01-05", "en")).toBe("5 Jan");
  expect(formatMonth("2026-01", "th")).toBe("มกราคม 2569");
  expect(formatMonth("2026-01", "en")).toBe("January 2026");
  expect(formatDateRange("2026-11-02", "2027-03-05", "th")).toBe("2 พ.ย. 2569 – 5 มี.ค. 2570");
  expect(formatDateRange("2026-11-02", "2027-03-05", "en")).toBe("2 Nov 2026 – 5 Mar 2027");
  expect(formatYear(2026, "th")).toBe("พ.ศ. 2569");
  expect(formatYear(2026, "en")).toBe("2026");
});

it("names weekdays in the interface language", () => {
  expect(weekdayName("2026-01-05", "th")).toBe("วันจันทร์");
  expect(weekdayName("2026-01-05", "en")).toBe("Monday");
  expect(shortWeekdayName("2026-01-05", "en")).toBe("Mon");
  expect(formatDateWithWeekday("2026-01-05", "en")).toBe("Monday, 5 January 2026");
  expect(weekdayNames("en")[0]).toBe("Sunday");
  expect(shortWeekdayNames("en")).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  expect(monthNames("en")).toHaveLength(12);
  expect(shortMonthNames("en")[11]).toBe("Dec");
});
