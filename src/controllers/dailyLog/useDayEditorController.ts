import { useState } from "react";
import { createDayEditorHandlers, type EditorPhase } from "@/handlers/dailyLog/dayEditorHandlers";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import { DEFAULT_STATUS } from "@/rules/dailyLog/entries";
import { holidayName } from "@/rules/dailyLog/workdays";
import { type Day, isWeekendDay } from "@/shared/lib/days";
import { formatThaiDateWithWeekday } from "@/shared/lib/thaiDate";

/** State and actions of the window for recording one day. */
export function useDayEditorController(
  day: Day,
  log: DailyLog,
  onDone: (message: string) => void,
) {
  const existing = log.entries.get(day);
  const [status, setStatus] = useState(existing?.status ?? DEFAULT_STATUS);
  const [note, setNote] = useState(existing?.note ?? "");
  const [phase, setPhase] = useState<EditorPhase>("editing");
  const handlers = createDayEditorHandlers({
    log,
    entry: { day, status, note },
    setPhase,
    onDone,
  });

  return {
    title: formatThaiDateWithWeekday(day),
    holiday: holidayName(day),
    isWeekend: isWeekendDay(day),
    status,
    setStatus,
    note,
    setNote,
    canDelete: existing !== undefined,
    isWorking: phase === "working",
    hasFailed: phase === "failed",
    isConfirmingDelete: phase === "confirming-delete",
    ...handlers,
  };
}
