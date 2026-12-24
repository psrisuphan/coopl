import { addDays, daysBetween, monthRange, weekStart, type Day, type Month } from "@/shared/lib/days";
import type { EntryMap, EntryStatus } from "./entry";
import { countWeeks, type InternshipPeriod } from "./internship";
import { holidayName, isWeekend } from "./workdays";

const DAYS_PER_WEEK = 7;

/** The seven days of the week starting on `firstDay`. */
function weekFrom(firstDay: Day): Day[] {
  return daysBetween(firstDay, addDays(firstDay, DAYS_PER_WEEK - 1));
}

/** Full weeks, Sunday to Saturday, that cover a month. */
export function monthWeeks(month: Month): Day[][] {
  const { start, end } = monthRange(month);
  const weeks: Day[][] = [];
  for (let day = weekStart(start); day <= end; day = addDays(day, DAYS_PER_WEEK)) {
    weeks.push(weekFrom(day));
  }
  return weeks;
}

/** Full weeks, Sunday to Saturday, that cover the internship. */
export function internshipWeeks(period: InternshipPeriod): Day[][] {
  const firstDay = weekStart(period.start);
  return Array.from({ length: countWeeks(period) }, (_, index) =>
    weekFrom(addDays(firstDay, index * DAYS_PER_WEEK)),
  );
}

/** How a day looks on the calendar. What the user recorded comes first. */
export type DayKind = EntryStatus | "holiday" | "weekend" | "unrecorded";

export function dayKind(day: Day, entries: EntryMap): DayKind {
  const entry = entries.get(day);
  if (entry) return entry.status;
  if (holidayName(day)) return "holiday";
  return isWeekend(day) ? "weekend" : "unrecorded";
}
