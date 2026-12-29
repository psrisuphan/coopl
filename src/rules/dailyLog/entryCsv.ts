import type { Day } from "@/shared/lib/days";
import type { Entry, EntryStatus } from "@/models/dailyLog/Entry";
import type {
  ImportRejectReason,
  ParsedEntryCsv,
} from "@/models/dailyLog/EntryImport";
import { decodeCsv, encodeCsv } from "./csvText";

/** The portable, language-neutral columns of a shared CSV file. */
export const ENTRY_CSV_HEADERS = [
  "date",
  "status",
  "note",
  "startTime",
  "endTime",
  "issues",
] as const;

export const ENTRY_CSV_MAX_BYTES = 512 * 1024;
export const ENTRY_CSV_MAX_ROWS = 2000;

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
const STATUSES: ReadonlySet<string> = new Set<EntryStatus>([
  "working",
  "leave",
  "public_holiday",
]);

function isStatus(value: string): value is EntryStatus {
  return STATUSES.has(value);
}

function isDay(value: string): value is Day {
  if (!DAY_PATTERN.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value;
}

function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function hasHeader(cells: string[]): boolean {
  return cells.length === ENTRY_CSV_HEADERS.length
    && ENTRY_CSV_HEADERS.every((name, index) => cells[index]?.trim() === name);
}

function rowCells(cells: string[]): string[] | null {
  if (cells.length <= ENTRY_CSV_HEADERS.length) {
    return [...cells, ...Array(ENTRY_CSV_HEADERS.length - cells.length).fill("")];
  }
  const extra = cells.slice(ENTRY_CSV_HEADERS.length);
  return extra.every((cell) => !cell.trim()) ? cells.slice(0, ENTRY_CSV_HEADERS.length) : null;
}

/** Export the user's entries in the format accepted by `parseEntryCsv`. */
export function entriesToCsv(entries: Entry[]): string {
  return encodeCsv([
    [...ENTRY_CSV_HEADERS],
    ...entries.map((entry) => [
      entry.day,
      entry.status,
      entry.note,
      entry.startTime ?? "",
      entry.endTime ?? "",
      entry.issues ?? "",
    ]),
  ]);
}

/** Parse and validate a shared CSV file without touching storage or accounts. */
export function parseEntryCsv(text: string): ParsedEntryCsv {
  if (new TextEncoder().encode(text).length > ENTRY_CSV_MAX_BYTES) {
    return { ok: false, error: "too-large" };
  }
  const decoded = decodeCsv(text);
  if (!decoded) return { ok: false, error: "invalid-csv" };

  const numbered = decoded
    .map((cells, index) => ({ cells, row: index + 1 }))
    .filter(({ cells }) => cells.some((cell) => cell.trim() !== ""));
  if (!numbered.length) return { ok: false, error: "empty" };

  const [header, ...data] = numbered;
  if (!header || !hasHeader(header.cells)) return { ok: false, error: "invalid-header" };
  if (data.length > ENTRY_CSV_MAX_ROWS) return { ok: false, error: "too-many-rows" };

  const entries: Entry[] = [];
  const rejected: { row: number; reason: ImportRejectReason }[] = [];
  const seen = new Set<string>();

  for (const { cells: rawCells, row } of data) {
    const cells = rowCells(rawCells);
    if (!cells) {
      rejected.push({ row, reason: "invalid-row" });
      continue;
    }
    const [day, status, note, start, end, issues] = cells;
    if (!isDay(day!.trim())) {
      rejected.push({ row, reason: "invalid-date" });
      continue;
    }
    if (!isStatus(status!.trim())) {
      rejected.push({ row, reason: "invalid-status" });
      continue;
    }
    if (seen.has(day!.trim())) {
      rejected.push({ row, reason: "duplicate-date" });
      continue;
    }

    const startTime = optional(start);
    const endTime = optional(end);
    if ((startTime && !TIME_PATTERN.test(startTime)) || (endTime && !TIME_PATTERN.test(endTime))) {
      rejected.push({ row, reason: "invalid-time" });
      continue;
    }

    const entry: Entry = {
      day: day!.trim(),
      status: status!.trim() as EntryStatus,
      note: note!.trim(),
    };
    if (entry.status === "working") {
      if (startTime) entry.startTime = startTime;
      if (endTime) entry.endTime = endTime;
    }
    const cleanedIssues = optional(issues);
    if (cleanedIssues) entry.issues = cleanedIssues;

    seen.add(entry.day);
    entries.push(entry);
  }

  return { ok: true, data: { entries, rejected, rowCount: data.length } };
}
