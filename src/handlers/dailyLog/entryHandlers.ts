import { entryService } from "@/containers/dailyLog";
import type { Entry, EntryMap } from "@/models/dailyLog/Entry";
import type { EntryImportResult } from "@/models/dailyLog/EntryImport";
import { toEntryMap, withEntry, withoutDay } from "@/rules/dailyLog/entries";
import type { Day } from "@/shared/lib/days";
import type { Updater } from "@/shared/lib/updater";

interface Dependencies {
  ownerId: string;
  updateEntries: Updater<EntryMap>;
  /** Called before a change is sent, so that older data is not shown over it. */
  onChange: () => void;
}

/** Changes an entry in the database first, then on screen. */
export function createEntryHandlers({ ownerId, updateEntries, onChange }: Dependencies) {
  return {
    async save(entry: Entry): Promise<void> {
      onChange();
      const saved = await entryService.saveEntry(ownerId, entry);
      updateEntries((entries) => withEntry(entries, saved));
    },

    async copyNote(days: Day[], note: string): Promise<number> {
      onChange();
      const { count, inserted, latest } = await entryService.copyNote(ownerId, days, note);
      onChange();
      updateEntries((entries) => latest ?? toEntryMap([...entries.values(), ...inserted]));
      return count;
    },

    async importEntries(entries: Entry[], overwrite: boolean): Promise<EntryImportResult> {
      onChange();
      const result = await entryService.importEntries(ownerId, entries, overwrite);
      onChange();
      updateEntries((current) => result.imported.reduce(withEntry, current));
      return result;
    },

    async remove(day: Day): Promise<void> {
      onChange();
      await entryService.removeEntry(ownerId, day);
      updateEntries((entries) => withoutDay(entries, day));
    },
  };
}
