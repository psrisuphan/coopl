import type { Day } from "@/shared/lib/days";
import type { Entry, EntryMap } from "./Entry";

/** Loaded entries and the ways to change them. */
export interface DailyLog {
  entries: EntryMap;
  save: (entry: Entry) => Promise<void>;
  remove: (day: Day) => Promise<void>;
}

export type DailyLogState =
  | { status: "loading" }
  | { status: "failed"; retry: () => void }
  | { status: "ready"; log: DailyLog };
