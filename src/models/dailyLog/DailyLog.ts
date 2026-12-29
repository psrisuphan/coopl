import type { Day } from "@/shared/lib/days";
import type { Entry, EntryMap } from "./Entry";

/** Loaded entries and the ways to change them. */
export interface DailyLog {
  entries: EntryMap;
  save: (entry: Entry) => Promise<void>;
  /** Number of new entries, excluding days already recorded on another device. */
  copyNote: (days: Day[], note: string) => Promise<number>;
  remove: (day: Day) => Promise<void>;
}

export type DailyLogState =
  | { status: "loading" }
  | { status: "failed"; retry: () => void }
  | { status: "ready"; log: DailyLog };
