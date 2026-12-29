import type { Entry } from "@/models/dailyLog/Entry";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";
import type { Day } from "@/shared/lib/days";
import { weekdayName } from "@/shared/lib/localDate";
import { formatDate } from "@/shared/lib/localDate";
import { statusLabel } from "./entries";

/** Column headings in the interface language. */
export function exportHeaders(language: Language = "th"): string[] {
  return [
    translate(language, "log.export.headerDayCe"),
    translate(language, "log.export.headerDayThai"),
    translate(language, "log.export.headerWeekday"),
    translate(language, "log.export.headerStatus"),
    translate(language, "log.export.headerNote"),
  ];
}

export const EXPORT_HEADERS = exportHeaders("th");

/** One entry in the order of the headers. */
export function toExportRow({ day, status, note }: Entry, language: Language = "th"): string[] {
  return [
    day,
    formatDate(day, language),
    weekdayName(day, language),
    statusLabel(status, language),
    note,
  ];
}

/** Tells Excel that the file is UTF-8, so Thai text is readable. */
const BYTE_ORDER_MARK = "\uFEFF";
const LINE_END = "\r\n";

function toCsvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function toCsv(entries: Entry[], language: Language = "th"): string {
  const rows = [exportHeaders(language), ...entries.map((entry) => toExportRow(entry, language))];
  const lines = rows.map((row) => row.map(toCsvCell).join() + LINE_END);
  return BYTE_ORDER_MARK + lines.join("");
}

/** File name without extension. An empty bound means no limit. */
export function exportFileName(start: Day, end: Day): string {
  if (!start && !end) return "coop-daily_all-dates";
  return `coop-daily_${start || "earliest"}_to_${end || "latest"}`;
}
