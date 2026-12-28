import { expect, it } from "vitest";
import { requestedLogDay } from "@/rules/dailyLog/calendar";
import { today } from "@/shared/lib/days";

const period = { start: "2026-12-16", end: "2027-03-01" };

it("resolves a homepage link at Bangkok midnight and supports explicit dates across years", () => {
  const before = today(new Date("2026-12-31T16:59:59Z"));
  const after = today(new Date("2026-12-31T17:00:00Z"));
  expect(requestedLogDay("today", period, before)).toBe("2026-12-31");
  expect(requestedLogDay("today", period, after)).toBe("2027-01-01");
  expect(requestedLogDay(period.start, period, after)).toBe(period.start);
  expect(requestedLogDay(period.end, period, before)).toBe(period.end);
});

it.each([null, "", "2026-12-15", "2027-03-02", "2027-02-29", "2026-13-01", "2027-01-00", "bad"])(
  "opens only the calendar for %s",
  (request) => expect(requestedLogDay(request, period, period.start)).toBeNull(),
);

it("does not open today's entry outside the official period", () => {
  expect(requestedLogDay("today", period, "2026-12-15")).toBeNull();
  expect(requestedLogDay("today", period, "2027-03-02")).toBeNull();
});
