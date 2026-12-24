import { weekdayOf, type Day } from "@/shared/lib/days";
import holidays from "../data/holidays.json";
import type { EntryMap } from "./entry";

const SUNDAY = 0;
const SATURDAY = 6;

const holidayNames = new Map<Day, string>(Object.entries(holidays));

/** Name of the Thai public holiday on a day, if there is one. */
export function holidayName(day: Day): string | undefined {
  return holidayNames.get(day);
}

export function isWeekend(day: Day): boolean {
  const weekday = weekdayOf(day);
  return weekday === SUNDAY || weekday === SATURDAY;
}

export function isWorkday(day: Day): boolean {
  return !isWeekend(day) && !holidayNames.has(day);
}

export interface RecordingSummary {
  recorded: number;
  /** Days that are recorded or should be. */
  total: number;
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
