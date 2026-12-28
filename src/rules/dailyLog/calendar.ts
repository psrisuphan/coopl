import type { DayKind } from "@/models/dailyLog/DayKind";
import type { EntryMap } from "@/models/dailyLog/Entry";
import type { InternshipPeriod } from "@/models/dailyLog/InternshipPeriod";
import {
  addDays,
  type Day,
  DAYS_PER_WEEK,
  weekFrom,
  weekStart,
} from "@/shared/lib/days";
import { countWeeks, isDuringInternship } from "./internship";
import { holidayName, isWorkday } from "./workdays";

/** Resolve "today" when the link opens, even if the homepage stayed open overnight. */
export function requestedLogDay(request: string | null, period: InternshipPeriod, now: Day): Day | null {
  const day = request === "today" ? now : request;
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day) || !isDuringInternship(day, period)) return null;
  // Reject impossible dates, including days that Date.parse rolls into the next month.
  const time = Date.parse(`${day}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day ? day : null;
}

const RESERVE_DAYS = 14;

export function reservePeriod({ end }: InternshipPeriod): InternshipPeriod {
  return { start: addDays(end, 1), end: addDays(end, RESERVE_DAYS) };
}

/** Full weeks for display only. Progress and exports still use the official period. */
export function internshipWeeks(period: InternshipPeriod): Day[][] {
  const firstDay = weekStart(period.start);
  const rows = countWeeks({ start: period.start, end: reservePeriod(period).end });
  return Array.from({ length: rows }, (_, index) =>
    weekFrom(addDays(firstDay, index * DAYS_PER_WEEK)),
  );
}

/** What the user recorded comes first. */
export function dayKind(day: Day, entries: EntryMap, workingDays?: string): DayKind {
  const entry = entries.get(day);
  if (entry) return entry.status;
  if (holidayName(day)) return "holiday";
  return isWorkday(day, workingDays) ? "unrecorded" : "day-off";
}
