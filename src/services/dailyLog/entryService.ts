import type { EntryRepository } from "@/interfaces/dailyLog/EntryRepository";
import type { Entry, EntryMap } from "@/models/dailyLog/Entry";
import type { EntryImportResult } from "@/models/dailyLog/EntryImport";
import { toEntryMap } from "@/rules/dailyLog/entries";
import type { Day } from "@/shared/lib/days";

function tidyEntry(entry: Entry): Entry {
  const working = entry.status === "working";
  return {
    ...entry,
    note: entry.note.trim(),
    startTime: working ? entry.startTime || undefined : undefined,
    endTime: working ? entry.endTime || undefined : undefined,
    issues: entry.issues?.trim() || undefined,
  };
}

export function createEntryService(entries: EntryRepository) {
  return {
    async loadEntries(ownerId: string): Promise<EntryMap> {
      return toEntryMap(await entries.list(ownerId));
    },

    /** Saves the entry and returns it as it was stored. */
    async saveEntry(ownerId: string, entry: Entry): Promise<Entry> {
      const tidied = tidyEntry(entry);
      await entries.save(ownerId, tidied);
      return tidied;
    },

    async importEntries(
      ownerId: string,
      candidates: Entry[],
      overwrite: boolean,
    ): Promise<EntryImportResult> {
      const tidied = candidates.map(tidyEntry);
      if (!tidied.length) return { imported: [], skipped: 0 };
      if (overwrite) {
        await entries.saveMany(ownerId, tidied);
        return { imported: tidied, skipped: 0 };
      }
      const inserted = await entries.insertEntries(ownerId, tidied);
      return { imported: inserted, skipped: tidied.length - inserted.length };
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
