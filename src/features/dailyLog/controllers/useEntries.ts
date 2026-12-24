import { useEffect, useRef, useState } from "react";
import type { Day } from "@/shared/lib/days";
import { useTabReturn } from "@/shared/lib/useTabReturn";
import { toEntryMap, type Entry, type EntryMap } from "../domain/entry";
import { deleteEntry, listEntries, saveEntry } from "../repositories/entryRepository";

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

/** Every entry of one user. A whole internship is small enough to load at once. */
export function useEntries(userId: string): DailyLogState {
  const [entries, setEntries] = useState<EntryMap | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const changeCount = useRef(0);

  useEffect(() => {
    let isCurrent = true;
    setEntries(null);
    setHasFailed(false);
    listEntries(userId).then(
      (loaded) => isCurrent && setEntries(toEntryMap(loaded)),
      (error) => {
        console.error(error);
        if (isCurrent) setHasFailed(true);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [userId, attempt]);

  // The same account may be open on a phone. Fetch its changes quietly, so that
  // an old tab does not show a recorded day as empty and overwrite it.
  useTabReturn(async () => {
    const countBefore = changeCount.current;
    try {
      const latest = await listEntries(userId);
      // A list requested before a change here would undo it on screen.
      if (changeCount.current === countBefore) setEntries(toEntryMap(latest));
    } catch (error) {
      console.warn("Could not refresh the entries:", error);
    }
  });

  async function save(entry: Entry) {
    const tidied = { ...entry, note: entry.note.trim() };
    changeCount.current += 1;
    await saveEntry(userId, tidied);
    setEntries((current) => toEntryMap([...withoutDay(current, entry.day), tidied]));
  }

  async function remove(day: Day) {
    changeCount.current += 1;
    await deleteEntry(userId, day);
    setEntries((current) => toEntryMap(withoutDay(current, day)));
  }

  if (hasFailed) return { status: "failed", retry: () => setAttempt((count) => count + 1) };
  if (!entries) return { status: "loading" };
  return { status: "ready", log: { entries, save, remove } };
}

function withoutDay(entries: EntryMap | null, day: Day): Entry[] {
  return [...(entries?.values() ?? [])].filter((entry) => entry.day !== day);
}
