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

    async copyNote(ownerId: string, days: Day[], note: string) {
      const targets = [...new Set(days)];
      if (!targets.length || !note.trim()) return { count: 0, inserted: [] };
      const inserted = await entries.insertMissing(ownerId, targets, note.trim());
      const count = inserted.length;
      if (count < targets.length) {
        // Another device filled a day. A failed refresh must not undo a successful copy.
        try {
          return { count, inserted, latest: toEntryMap(await entries.list(ownerId)) };
        } catch (error) {
          console.warn("Could not refresh the entries:", error);
        }
      }
      return { count, inserted };
    },

    removeEntry: (ownerId: string, day: Day): Promise<void> => entries.remove(ownerId, day),
  };
}
