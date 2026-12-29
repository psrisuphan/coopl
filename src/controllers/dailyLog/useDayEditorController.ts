import { useState } from "react";
import { createDayEditorHandlers, type EditorPhase } from "@/handlers/dailyLog/dayEditorHandlers";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import { canCopyNote } from "@/rules/dailyLog/copyNote";
import { DEFAULT_STATUS, previousWorkEntry } from "@/rules/dailyLog/entries";
import { holidayName, isScheduledWeekday } from "@/rules/dailyLog/workdays";
import { useConfirm } from "@/shared/components/ConfirmDialog/confirmContext";
import type { Day } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatDateWithWeekday, formatShortDate } from "@/shared/lib/localDate";

/** State and actions of the window for recording one day. */
export function useDayEditorController(
  day: Day,
  workingDays: string,
  log: DailyLog,
  onDone: (message: string) => void,
  onClose: () => void,
) {
  const { language, t } = useLanguage();
  const confirm = useConfirm();
  const [copying, setCopying] = useState(false);
  const existing = log.entries.get(day);
  const [status, setStatus] = useState(existing?.status ?? DEFAULT_STATUS);
  const [note, setNote] = useState(existing?.note ?? "");
  const [startTime, setStartTime] = useState(existing?.startTime ?? "");
  const [endTime, setEndTime] = useState(existing?.endTime ?? "");
  const [issues, setIssues] = useState(existing?.issues ?? "");
  const [phase, setPhase] = useState<EditorPhase>("editing");
  const entry = { day, status, note, startTime, endTime, issues };
  const previous = previousWorkEntry(log.entries, entry);
  const isDirty = existing
    ? status !== existing.status
      || note !== existing.note
      || startTime !== (existing.startTime ?? "")
      || endTime !== (existing.endTime ?? "")
      || issues !== (existing.issues ?? "")
    : status !== DEFAULT_STATUS || note !== "" || startTime !== "" || endTime !== "" || issues !== "";
  async function requestClose() {
    if (phase === "working") return;
    if (isDirty && !(await confirm({
      message: t("log.editor.confirmDiscard"),
      confirmLabel: t("log.editor.discard"),
    }))) return;
    onClose();
  }
  const handlers = createDayEditorHandlers({
    log,
    entry,
    setPhase,
    onDone,
    language,
  });

  return {
    title: formatDateWithWeekday(day, language),
    holiday: holidayName(day, language),
    isDayOff: !isScheduledWeekday(day, workingDays),
    status,
    setStatus,
    note,
    setNote,
    startTime, setStartTime, endTime, setEndTime, issues, setIssues,
    overnight: !!startTime && !!endTime && endTime < startTime,
    resetHours() {
      setStartTime("");
      setEndTime("");
    },
    reuse: previous && phase !== "working" && phase !== "confirming-delete"
      ? { date: formatShortDate(previous.day, language), apply: () => setNote(previous.note) }
      : undefined,
    copying,
    isDirty,
    requestClose,
    back: () => setCopying(false),
    startCopy: phase === "editing" && canCopyNote(existing, entry)
      ? () => setCopying(true) : undefined,
    canDelete: existing !== undefined,
    isWorking: phase === "working",
    hasFailed: phase === "failed",
    isConfirmingDelete: phase === "confirming-delete",
    ...handlers,
  };
}
