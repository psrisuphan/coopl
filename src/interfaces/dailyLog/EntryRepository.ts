import type { Entry } from "@/models/dailyLog/Entry";
import type { Day } from "@/shared/lib/days";

/** Where entries are kept. `ownerId` is the id of the owner's profile. */
export interface EntryRepository {
  /** Every entry of one owner, oldest first. */
  list(ownerId: string): Promise<Entry[]>;
  /** Adds the entry, or replaces the one already on that day. */
  save(ownerId: string, entry: Entry): Promise<void>;
  /** Inserts only missing days and returns just the new rows. */
  insertMissing(ownerId: string, days: Day[], note: string): Promise<Entry[]>;
  remove(ownerId: string, day: Day): Promise<void>;
}
