import type { Entry } from "@/models/dailyLog/Entry";
import type { Day } from "@/shared/lib/days";
import { formatThaiDate, thaiWeekday } from "@/shared/lib/thaiDate";
import { STATUS_LABELS } from "./entries";

export const EXPORT_HEADERS = ["วันที่ (ค.ศ.)", "วันที่ (ไทย)", "วัน", "สถานะ", "โน้ต"];

/** One entry in the order of the headers. */
export function toExportRow({ day, status, note }: Entry): string[] {
  return [day, formatThaiDate(day), thaiWeekday(day), STATUS_LABELS[status], note];
}

/** Tells Excel that the file is UTF-8, so Thai text is readable. */
const BYTE_ORDER_MARK = "\uFEFF";
const LINE_END = "\r\n";

function toCsvCell(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
}

export function toCsv(entries: Entry[]): string {
  const rows = [EXPORT_HEADERS, ...entries.map(toExportRow)];
  const lines = rows.map((row) => row.map(toCsvCell).join() + LINE_END);
  return BYTE_ORDER_MARK + lines.join("");
}

/** File name without extension. An empty bound means no limit. */
export function exportFileName(start: Day, end: Day): string {
  if (!start && !end) return "coop-daily_all-dates";
  return `coop-daily_${start || "earliest"}_to_${end || "latest"}`;
}
