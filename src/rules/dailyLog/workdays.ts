import holidays from "@/features/dailyLog/data/holidays.json";
import type { EntryMap } from "@/models/dailyLog/Entry";
import type { RecordingSummary } from "@/models/dailyLog/RecordingSummary";
import { type Day, isWeekendDay } from "@/shared/lib/days";

const holidayNames = new Map<Day, string>(Object.entries(holidays));

/** Name of the Thai public holiday on a day, if there is one. */
export function holidayName(day: Day): string | undefined {
  return holidayNames.get(day);
}

export function isWorkday(day: Day): boolean {
  return !isWeekendDay(day) && !holidayNames.has(day);
}

/**
 * How much of a stretch of days is recorded. Days off are not missing, so they
 * only count when the user recorded them anyway.
 */
export function summarizeRecording(days: Day[], entries: EntryMap): RecordingSummary {
  return {
    recorded: days.filter((day) => entries.has(day)).length,
    total: days.filter((day) => entries.has(day) || isWorkday(day)).length,
  };
}
