import { useEffect, useRef, useState } from "react";
import { entryService } from "@/containers/dailyLog";
import { createEntryHandlers } from "@/handlers/dailyLog/entryHandlers";
import type { DailyLogState } from "@/models/dailyLog/DailyLog";
import type { EntryMap } from "@/models/dailyLog/Entry";
import { useTabReturn } from "@/shared/hooks/useTabReturn";

/** Loads every entry of one owner. A whole internship is small enough. */
export function useEntriesController(ownerId: string): DailyLogState {
  const [entries, setEntries] = useState<EntryMap | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const changeCount = useRef(0);

  useEffect(() => {
    let isCurrent = true;
    setEntries(null);
    setHasFailed(false);
    entryService.loadEntries(ownerId).then(
      (loaded) => isCurrent && setEntries(loaded),
      (error) => {
        console.error(error);
        if (isCurrent) setHasFailed(true);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [ownerId, attempt]);

  // The same account may be open on a phone. Fetch its changes quietly, so that
  // an old tab does not show a recorded day as empty and overwrite it.
  useTabReturn(async () => {
    const countBefore = changeCount.current;
    try {
      const latest = await entryService.loadEntries(ownerId);
      // A list requested before a change here would undo it on screen.
      if (changeCount.current === countBefore) setEntries(latest);
    } catch (error) {
      console.warn("Could not refresh the entries:", error);
    }
  });

  if (hasFailed) return { status: "failed", retry: () => setAttempt((count) => count + 1) };
  if (!entries) return { status: "loading" };

  const handlers = createEntryHandlers({
    ownerId,
    updateEntries: (change) => setEntries((current) => change(current ?? new Map())),
    onChange: () => {
      changeCount.current += 1;
    },
  });
  return { status: "ready", log: { entries, ...handlers } };
}
