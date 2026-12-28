import { type Day, type Month, monthRange, weekdayOf } from "./days";

const BUDDHIST_ERA_OFFSET = 543;

export function toBuddhistYear(year: number): number {
  return year + BUDDHIST_ERA_OFFSET;
}

const MONTH_NAMES = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

export const SHORT_MONTH_NAMES = [
  "ม.ค.",
  "ก.พ.",
  "มี.ค.",
  "เม.ย.",
  "พ.ค.",
  "มิ.ย.",
  "ก.ค.",
  "ส.ค.",
  "ก.ย.",
  "ต.ค.",
  "พ.ย.",
  "ธ.ค.",
];

/** Sunday first, like the calendar. */
export const WEEKDAY_NAMES = [
  "วันอาทิตย์",
  "วันจันทร์",
  "วันอังคาร",
  "วันพุธ",
  "วันพฤหัสบดี",
  "วันศุกร์",
  "วันเสาร์",
];

/** Sunday first, like the calendar. */
export const SHORT_WEEKDAY_NAMES = ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];

function format(day: Day, monthNames: string[], withYear: boolean): string {
  const [year, month, date] = day.split("-").map(Number);
  const monthName = monthNames[(month ?? 0) - 1];
  if (!year || !monthName || !date) return "";
  return `${date} ${monthName}${withYear ? ` ${toBuddhistYear(year)}` : ""}`;
}

/** "5 มกราคม 2569". Anything that is not a day gives "". */
export function formatThaiDate(day: Day): string {
  return format(day, MONTH_NAMES, true);
}

/** "5 ม.ค." */
export function formatShortThaiDate(day: Day): string {
  return format(day, SHORT_MONTH_NAMES, false);
}

export function thaiWeekday(day: Day): string {
  return WEEKDAY_NAMES[weekdayOf(day)] ?? "";
}

/** "วันจันทร์ที่ 5 มกราคม 2569" */
export function formatThaiDateWithWeekday(day: Day): string {
  return `${thaiWeekday(day)}ที่ ${formatThaiDate(day)}`;
}

/** "มกราคม 2569" */
export function formatThaiMonth(month: Month): string {
  return formatThaiDate(monthRange(month).start).replace(/^1 /, "");
}

/** "2 พ.ย. 2569 – 5 มี.ค. 2570" */
export function formatThaiDateRange(start: Day, end: Day): string {
  const [from, to] = [start, end].map((day) => format(day, SHORT_MONTH_NAMES, true));
  return `${from} – ${to}`;
}
