import { type Day, type Month, monthRange, weekdayOf } from "./days";

export const ENGLISH_MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export const ENGLISH_SHORT_MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** Sunday first, like the calendar. */
export const ENGLISH_WEEKDAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

/** Sunday first, like the calendar. */
export const ENGLISH_SHORT_WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function format(day: Day, monthNames: string[], withYear: boolean): string {
  const [year, month, date] = day.split("-").map(Number);
  const monthName = monthNames[(month ?? 0) - 1];
  if (!year || !monthName || !date) return "";
  return `${date} ${monthName}${withYear ? ` ${year}` : ""}`;
}

/** "5 January 2026". Anything that is not a day gives "". */
export function formatEnglishDate(day: Day): string {
  return format(day, ENGLISH_MONTH_NAMES, true);
}

/** "5 Jan" */
export function formatShortEnglishDate(day: Day): string {
  return format(day, ENGLISH_SHORT_MONTH_NAMES, false);
}

export function englishWeekday(day: Day): string {
  return ENGLISH_WEEKDAY_NAMES[weekdayOf(day)] ?? "";
}

/** "Monday, 5 January 2026" */
export function formatEnglishDateWithWeekday(day: Day): string {
  return `${englishWeekday(day)}, ${formatEnglishDate(day)}`;
}

/** "January 2026" */
export function formatEnglishMonth(month: Month): string {
  return formatEnglishDate(monthRange(month).start).replace(/^1 /, "");
}

/** "2 Nov 2026 – 5 Mar 2027" */
export function formatEnglishDateRange(start: Day, end: Day): string {
  const [from, to] = [start, end].map((day) => format(day, ENGLISH_SHORT_MONTH_NAMES, true));
  return `${from} – ${to}`;
}
