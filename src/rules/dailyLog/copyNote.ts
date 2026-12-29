import type { Entry, EntryMap } from "@/models/dailyLog/Entry";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { daysBetween } from "@/shared/lib/days";
import { isWorkday } from "./workdays";

/** Leaving the editor after copying must never discard an unsaved edit. */
export function canCopyNote(saved: Entry | undefined, draft: Entry): boolean {
  return saved?.status === "working" && draft.status === "working"
    && !!draft.note.trim() && saved.note === draft.note
    && (saved.startTime ?? "") === (draft.startTime ?? "")
    && (saved.endTime ?? "") === (draft.endTime ?? "")
    && (saved.issues ?? "") === (draft.issues ?? "");
}

export function copyTargets(
  { period, workingDays }: Pick<LogOwner, "period" | "workingDays">,
  entries: EntryMap,
) {
  return new Set(daysBetween(period.start, period.end).filter(
    (day) => !entries.has(day) && isWorkday(day, workingDays),
  ));
}
