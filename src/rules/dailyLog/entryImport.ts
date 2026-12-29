import type { Entry, EntryMap } from "@/models/dailyLog/Entry";
import type { EntryImportPlan } from "@/models/dailyLog/EntryImport";

/** Decide which parsed rows to write, depending on the overwrite option. */
export function planEntryImport(
  candidates: Entry[],
  existing: EntryMap,
  overwrite: boolean,
): EntryImportPlan {
  const conflicts = candidates.filter((entry) => existing.has(entry.day));
  return {
    conflicts,
    toImport: overwrite ? candidates : candidates.filter((entry) => !existing.has(entry.day)),
  };
}
