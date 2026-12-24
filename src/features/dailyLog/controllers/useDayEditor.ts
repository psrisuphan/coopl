import { useState } from "react";
import type { Day } from "@/shared/lib/days";
import { DEFAULT_STATUS, type EntryStatus } from "../domain/entry";
import type { DailyLog } from "./useEntries";

type EditorStatus = "idle" | "confirming-delete" | "working" | "failed";

/** State and actions of the form for one day. */
export function useDayEditor(day: Day, log: DailyLog, onDone: (message: string) => void) {
  const existing = log.entries.get(day);
  const [status, setStatus] = useState<EntryStatus>(existing?.status ?? DEFAULT_STATUS);
  const [note, setNote] = useState(existing?.note ?? "");
  const [editorStatus, setEditorStatus] = useState<EditorStatus>("idle");

  async function run(action: () => Promise<void>, message: string) {
    setEditorStatus("working");
    try {
      await action();
      onDone(message);
    } catch (error) {
      console.error(error);
      setEditorStatus("failed");
    }
  }

  return {
    status,
    setStatus,
    note,
    setNote,
    editorStatus,
    canDelete: existing !== undefined,
    save: () => run(() => log.save({ day, status, note }), "บันทึกแล้ว"),
    askToDelete: () => setEditorStatus("confirming-delete"),
    cancelDelete: () => setEditorStatus("idle"),
    confirmDelete: () => run(() => log.remove(day), "ลบบันทึกแล้ว"),
  };
}
