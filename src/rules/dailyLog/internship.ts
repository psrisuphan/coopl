import type { EntryMap } from "@/models/dailyLog/Entry";
import type { InternshipPeriod } from "@/models/dailyLog/InternshipPeriod";
import type { InternshipProgress } from "@/models/dailyLog/InternshipProgress";
import { type Day, daysApart, daysBetween, weekStart } from "@/shared/lib/days";
import { isWorkday } from "./workdays";

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function isDuringInternship(day: Day, { start, end }: InternshipPeriod): boolean {
  return day >= start && day <= end;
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

/** Entries outside the internship do not count. */
export function countRecordedDays({ start, end }: InternshipPeriod, entries: EntryMap): number {
  return daysBetween(start, end).filter((day) => entries.has(day)).length;
}

/** A saved entry of any status accounts for the day. Today has its own prompt. */
export function missingWorkdays(
  { start, end }: InternshipPeriod,
  entries: EntryMap,
  today: Day,
  workingDays?: string,
): Day[] {
  return daysBetween(start, end).filter(
    (day) => day < today && !entries.has(day) && isWorkday(day, workingDays),
  );
}

export function measureProgress(
  period: InternshipPeriod,
  entries: EntryMap,
  today: Day,
  workingDays?: string,
): InternshipProgress {
  const days = daysBetween(period.start, period.end);
  const elapsedDays = days.filter((day) => day <= today);
  const scheduled = days.filter((day) => isWorkday(day, workingDays));
  const totalWeeks = countWeeks(period);
  const isActive = isDuringInternship(today, period);
  const elapsedPercent = Math.round((elapsedDays.length * 100) / days.length);

  return {
    phase: isActive ? "active" : today < period.start ? "before" : "after",
    week: clamp(weekNumber(today, period), 1, totalWeeks),
    totalWeeks,
    recordedDays: countRecordedDays(period, entries),
    elapsedWorkdays: scheduled.filter((day) => day <= today).length,
    totalWorkdays: scheduled.length,
    // Once the internship has started, some of it has passed.
    elapsedPercent: isActive ? Math.max(1, elapsedPercent) : elapsedPercent,
  };
}
