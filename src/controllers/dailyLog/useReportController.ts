import { useState } from "react";
import type { EntryMap } from "@/models/dailyLog/Entry";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { countStatuses, entriesInRange, statusLabel } from "@/rules/dailyLog/entries";
import { daysBetween, monthOf, monthRange, today } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatDate, formatDateWithWeekday, formatMonth } from "@/shared/lib/localDate";

/** State and content of the printable monthly report. */
export function useReportController(owner: LogOwner, entries: EntryMap) {
  const { language } = useLanguage();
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
      .map((value) => ({ value, label: formatMonth(value, language) })),
    monthTitle: formatMonth(month, language),
    ownerName: owner.name,
    createdOn: formatDate(today(), language),
    recordedDays: monthEntries.length,
    statusCounts: countStatuses(daysBetween(start, end), entries, language),
    rows: monthEntries.map(({ day, status, note }) => ({
      day,
      date: formatDateWithWeekday(day, language),
      status,
      statusLabel: statusLabel(status, language),
      note,
    })),
    print: () => window.print(),
  };
}

/** Everything the monthly report shows. */
export type ReportController = ReturnType<typeof useReportController>;
