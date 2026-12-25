import { useState } from "react";
import type { EntryMap } from "@/models/dailyLog/Entry";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { countStatuses, entriesInRange, STATUS_LABELS } from "@/rules/dailyLog/entries";
import { daysBetween, monthOf, monthRange, today } from "@/shared/lib/days";
import { formatThaiDate, formatThaiDateWithWeekday, formatThaiMonth } from "@/shared/lib/thaiDate";

/** State and content of the printable monthly report. */
export function useReportController(owner: LogOwner, entries: EntryMap) {
  const [month, setMonth] = useState(monthOf(today()));
  const { start, end } = monthRange(month);
  const monthEntries = entriesInRange(entries, start, end);
  const months = new Set([...[...entries.keys()].map(monthOf), monthOf(today())]);

  return {
    month,
    setMonth,
    monthOptions: [...months]
      .sort()
      .reverse()
      .map((value) => ({ value, label: formatThaiMonth(value) })),
    monthTitle: formatThaiMonth(month),
    ownerName: owner.name,
    createdOn: formatThaiDate(today()),
    recordedDays: monthEntries.length,
    statusCounts: countStatuses(daysBetween(start, end), entries),
    rows: monthEntries.map(({ day, status, note }) => ({
      day,
      date: formatThaiDateWithWeekday(day),
      status,
      statusLabel: STATUS_LABELS[status],
      note,
    })),
    print: () => window.print(),
  };
}

/** Everything the monthly report shows. */
export type ReportController = ReturnType<typeof useReportController>;
