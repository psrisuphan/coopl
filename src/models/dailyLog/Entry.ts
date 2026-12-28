import type { Day } from "@/shared/lib/days";

/** What a day can be recorded as. */
export type EntryStatus = "working" | "leave" | "public_holiday";

/** The record of one day. There is at most one per day. */
export interface Entry {
  day: Day;
  status: EntryStatus;
  note: string;
  /** Optional local times in HH:mm. An earlier end is on the following day. */
  startTime?: string;
  endTime?: string;
  issues?: string;
}

/** Entries by day, in calendar order. */
export type EntryMap = ReadonlyMap<Day, Entry>;
