import type { EntryRepository } from "@/interfaces/dailyLog/EntryRepository";
import type { Entry, EntryMap } from "@/models/dailyLog/Entry";
import { toEntryMap } from "@/rules/dailyLog/entries";
import type { Day } from "@/shared/lib/days";

export function createEntryService(entries: EntryRepository) {
  return {
    async loadEntries(ownerId: string): Promise<EntryMap> {
      return toEntryMap(await entries.list(ownerId));
    },

    /** Saves the entry and returns it as it was stored. */
    async saveEntry(ownerId: string, entry: Entry): Promise<Entry> {
      const working = entry.status === "working";
      const tidied = {
        ...entry,
        note: entry.note.trim(),
        startTime: working ? entry.startTime || undefined : undefined,
        endTime: working ? entry.endTime || undefined : undefined,
        issues: entry.issues?.trim() || undefined,
      };
      await entries.save(ownerId, tidied);
      return tidied;
    },

    removeEntry: (ownerId: string, day: Day): Promise<void> => entries.remove(ownerId, day),
  };
}
