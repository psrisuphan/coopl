import type { Day } from "@/shared/lib/days";

/** What a day can be recorded as, in the order shown to the user. */
export const STATUS_LABELS = {
  working: "ทำงาน",
  leave: "ลา",
  public_holiday: "วันหยุดราชการ",
} as const;

export type EntryStatus = keyof typeof STATUS_LABELS;

export const STATUSES = Object.keys(STATUS_LABELS) as EntryStatus[];

export const DEFAULT_STATUS: EntryStatus = "working";

/** The record of one day. There is at most one per day. */
export interface Entry {
  day: Day;
  status: EntryStatus;
  note: string;
}

/** Entries by day, in calendar order. */
export type EntryMap = ReadonlyMap<Day, Entry>;

export function toEntryMap(entries: Iterable<Entry>): EntryMap {
  const sorted = [...entries].sort((a, b) => (a.day < b.day ? -1 : 1));
  return new Map(sorted.map((entry) => [entry.day, entry]));
}

/** Entries from `start` to `end`. An empty bound means no limit. */
export function entriesInRange(entries: EntryMap, start: Day, end: Day): Entry[] {
  return [...entries.values()].filter(
    ({ day }) => (!start || day >= start) && (!end || day <= end),
  );
}
