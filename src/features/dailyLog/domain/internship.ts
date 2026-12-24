import { daysApart, daysBetween, weekStart, type Day } from "@/shared/lib/days";
import type { EntryMap } from "./entry";
import { isWorkday } from "./workdays";

export interface InternshipPeriod {
  start: Day;
  end: Day;
}

export interface InternshipProgress {
  phase: "before" | "active" | "after";
  /** Counted from 1; weeks start on Sunday. */
  week: number;
  totalWeeks: number;
  recordedDays: number;
  elapsedWorkdays: number;
  totalWorkdays: number;
  elapsedPercent: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** The day itself, or the nearest day of the internship. */
export function clampToPeriod(day: Day, { start, end }: InternshipPeriod): Day {
  if (day < start) return start;
  return day > end ? end : day;
}

/** Week number of a day, counted from the week the internship starts in. */
function weekNumber(day: Day, { start }: InternshipPeriod): number {
  return Math.floor(daysApart(weekStart(start), day) / 7) + 1;
}

export function countWeeks(period: InternshipPeriod): number {
  return weekNumber(period.end, period);
}

export function measureProgress(
  period: InternshipPeriod,
  entries: EntryMap,
  today: Day,
): InternshipProgress {
  const days = daysBetween(period.start, period.end);
  const elapsedDays = days.filter((day) => day <= today);
  const totalWeeks = countWeeks(period);
  const isActive = today >= period.start && today <= period.end;
  const elapsedPercent = Math.round((elapsedDays.length * 100) / days.length);

  return {
    phase: isActive ? "active" : today < period.start ? "before" : "after",
    week: clamp(weekNumber(today, period), 1, totalWeeks),
    totalWeeks,
    recordedDays: days.filter((day) => entries.has(day)).length,
    elapsedWorkdays: elapsedDays.filter(isWorkday).length,
    totalWorkdays: days.filter(isWorkday).length,
    // Once the internship has started, some of it has passed.
    elapsedPercent: isActive ? Math.max(1, elapsedPercent) : elapsedPercent,
  };
}
