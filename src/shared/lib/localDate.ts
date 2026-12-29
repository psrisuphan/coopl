import type { Language } from "@/shared/i18n/Language";
import { type Day, type Month, weekdayOf } from "./days";
import {
  ENGLISH_MONTH_NAMES,
  ENGLISH_SHORT_MONTH_NAMES,
  ENGLISH_SHORT_WEEKDAY_NAMES,
  ENGLISH_WEEKDAY_NAMES,
  englishWeekday,
  formatEnglishDate,
  formatEnglishDateRange,
  formatEnglishDateWithWeekday,
  formatEnglishMonth,
  formatShortEnglishDate,
} from "./englishDate";
import {
  SHORT_MONTH_NAMES,
  SHORT_WEEKDAY_NAMES,
  WEEKDAY_NAMES,
  formatShortThaiDate,
  formatThaiDate,
  formatThaiDateRange,
  formatThaiDateWithWeekday,
  formatThaiMonth,
  thaiWeekday,
  toBuddhistYear,
} from "./thaiDate";

const THAI_MONTH_NAMES = [
  "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
  "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม",
];

/** Full date in the interface language. Thai uses Buddhist Era, English Gregorian. */
export function formatDate(day: Day, language: Language): string {
  return language === "en" ? formatEnglishDate(day) : formatThaiDate(day);
}

export function formatShortDate(day: Day, language: Language): string {
  return language === "en" ? formatShortEnglishDate(day) : formatShortThaiDate(day);
}

export function weekdayName(day: Day, language: Language): string {
  return language === "en" ? englishWeekday(day) : thaiWeekday(day);
}

export function shortWeekdayName(day: Day, language: Language): string {
  const index = weekdayOf(day);
  const names = language === "en" ? ENGLISH_SHORT_WEEKDAY_NAMES : SHORT_WEEKDAY_NAMES;
  return names[index] ?? "";
}

export function weekdayNames(language: Language): string[] {
  return language === "en" ? ENGLISH_WEEKDAY_NAMES : WEEKDAY_NAMES;
}

export function shortWeekdayNames(language: Language): string[] {
  return language === "en" ? ENGLISH_SHORT_WEEKDAY_NAMES : SHORT_WEEKDAY_NAMES;
}

export function monthNames(language: Language): string[] {
  return language === "en" ? ENGLISH_MONTH_NAMES : THAI_MONTH_NAMES;
}

export function shortMonthNames(language: Language): string[] {
  return language === "en" ? ENGLISH_SHORT_MONTH_NAMES : SHORT_MONTH_NAMES;
}

export function formatDateWithWeekday(day: Day, language: Language): string {
  return language === "en" ? formatEnglishDateWithWeekday(day) : formatThaiDateWithWeekday(day);
}

export function formatMonth(month: Month, language: Language): string {
  return language === "en" ? formatEnglishMonth(month) : formatThaiMonth(month);
}

export function formatDateRange(start: Day, end: Day, language: Language): string {
  return language === "en" ? formatEnglishDateRange(start, end) : formatThaiDateRange(start, end);
}

/** "พ.ศ. 2569" in Thai, "2026" in English. */
export function formatYear(year: number, language: Language): string {
  return language === "en" ? String(year) : `พ.ศ. ${toBuddhistYear(year)}`;
}
