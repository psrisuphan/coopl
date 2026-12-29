import { useMemo, useState } from "react";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { copyTargets } from "@/rules/dailyLog/copyNote";
import { clampToPeriod } from "@/rules/dailyLog/internship";
import { addMonths, type Day, monthOf, monthWeeks } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatMonth } from "@/shared/lib/localDate";

export function useCopyNoteController(
  day: Day, note: string, owner: LogOwner, log: DailyLog, onDone: (message: string) => void,
) {
  const { language, t } = useLanguage();
  const { period } = owner;
  const [month, setMonth] = useState(() => monthOf(clampToPeriod(day, period)));
  const [chosen, setChosen] = useState<Day[]>([]);
  const [phase, setPhase] = useState<"ready" | "working" | "failed">("ready");
  const available = useMemo(() => copyTargets(owner, log.entries), [owner, log.entries]);
  // Returning to this tab can refresh the log while the picker is open.
  const targets = chosen.filter((date) => date !== day && available.has(date));
  const source = log.entries.get(day);
  const changed = source?.status !== "working" || source.note !== note;
  const busy = phase === "working";

  return {
    busy, changed,
    failed: phase === "failed",
    monthLabel: formatMonth(month, language),
    previous: month > monthOf(period.start) ? () => setMonth(addMonths(month, -1)) : undefined,
    next: month < monthOf(period.end) ? () => setMonth(addMonths(month, 1)) : undefined,
    cells: monthWeeks(month).flat().map((date) => monthOf(date) === month ? {
      date,
      disabled: date === day || !available.has(date),
      selected: targets.includes(date),
    } : null),
    count: targets.length,
    toggle(date: Day) {
      setChosen(targets.includes(date) ? targets.filter((d) => d !== date) : [...targets, date]);
    },
    clear: () => setChosen([]),
    async copy() {
      if (!targets.length || busy || changed) return;
      setPhase("working");
      try {
        const count = await log.copyNote(targets, note);
        const skipped = targets.length - count;
        onDone(
          t("log.copy.done", { count }) + (skipped ? t("log.copy.skipped", { count: skipped }) : ""),
        );
      } catch (error) {
        console.error(error);
        setPhase("failed");
      }
    },
  };
}
