/**
 * A calendar day as "YYYY-MM-DD". Days are plain text so that no time zone can
 * move them, and because text in this format sorts in calendar order.
 */
export type Day = string;

export const DAYS_PER_WEEK = 7;

/** Sorted weekday digits in the same order as weekdayOf (Sunday = 0). */
export const DEFAULT_WORKING_DAYS = "12345";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const TIME_ZONE = "Asia/Bangkok";

// Arithmetic happens at midnight UTC, where every day is 24 hours long.
function toTime(day: Day): number {
  return Date.parse(`${day}T00:00:00Z`);
}

function fromTime(time: number): Day {
  return new Date(time).toISOString().slice(0, 10);
}

/** Today in Thailand, wherever the browser is. */
export function today(now = new Date()): Day {
  // The Swedish format happens to be exactly "YYYY-MM-DD".
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TIME_ZONE }).format(now);
}

export function addDays(day: Day, count: number): Day {
  return fromTime(toTime(day) + count * DAY_IN_MS);
}

/** The time in Thailand as "HH:MM". */
export function timeOfDay(now = new Date()): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: TIME_ZONE, timeStyle: "short" }).format(now);
}

/** How many days after `start` the day `end` is. */
export function daysApart(start: Day, end: Day): number {
  return (toTime(end) - toTime(start)) / DAY_IN_MS;
}

/** Every day from `start` to `end`, both included. */
export function daysBetween(start: Day, end: Day): Day[] {
  return Array.from({ length: daysApart(start, end) + 1 }, (_, index) => addDays(start, index));
}

/** 0 for Sunday to 6 for Saturday. */
export function weekdayOf(day: Day): number {
  return new Date(toTime(day)).getUTCDay();
}

/** Saturday or Sunday. */
export function isWeekendDay(day: Day): boolean {
  return weekdayOf(day) % (DAYS_PER_WEEK - 1) === 0;
}

/** The Sunday that starts the week of `day`. */
export function weekStart(day: Day): Day {
  return addDays(day, -weekdayOf(day));
}

/** A month as "YYYY-MM". */
export type Month = string;

export function monthOf(day: Day): Month {
  return day.slice(0, 7);
}

export function addMonths(month: Month, count: number): Month {
  const [year = 0, number = 1] = month.split("-").map(Number);
  return fromTime(Date.UTC(year, number - 1 + count, 1)).slice(0, 7);
}

/** The seven days of the week starting on `firstDay`. */
export function weekFrom(firstDay: Day): Day[] {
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

/** The first and last day of a month. */
export function monthRange(month: Month): { start: Day; end: Day } {
  const start = `${month}-01`;
  return { start, end: addDays(`${addMonths(month, 1)}-01`, -1) };
}
