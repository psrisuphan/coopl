import holidays from "@/data/dailyLog/holidays.json";
import holidayNamesEn from "@/data/dailyLog/holidayNamesEn.json";
import type { EntryMap } from "@/models/dailyLog/Entry";
import type { RecordingSummary } from "@/models/dailyLog/RecordingSummary";
import type { Language } from "@/shared/i18n/Language";
import { type Day, DEFAULT_WORKING_DAYS, weekdayOf } from "@/shared/lib/days";

const holidayNames = new Map<Day, string>(Object.entries(holidays));
const holidayNamesEnglish = new Map<Day, string>(Object.entries(holidayNamesEn));

/** Name of the Thai public holiday on a day, if there is one. */
export function holidayName(day: Day, language: Language = "th"): string | undefined {
  return (language === "en" ? holidayNamesEnglish : holidayNames).get(day) ?? holidayNames.get(day);
}

export function isScheduledWeekday(day: Day, workingDays = DEFAULT_WORKING_DAYS): boolean {
  return workingDays.includes(String(weekdayOf(day)));
}

export function isWorkday(day: Day, workingDays = DEFAULT_WORKING_DAYS): boolean {
  return isScheduledWeekday(day, workingDays) && !holidayNames.has(day);
}

/**
 * How much of a stretch of days is recorded. Days off are not missing, so they
 * only count when the user recorded them anyway.
 */
export function summarizeRecording(
  days: Day[], entries: EntryMap, workingDays = DEFAULT_WORKING_DAYS,
): RecordingSummary {
  return {
    recorded: days.filter((day) => entries.has(day)).length,
    total: days.filter((day) => entries.has(day) || isWorkday(day, workingDays)).length,
  };
}
