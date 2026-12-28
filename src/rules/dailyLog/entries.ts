import type { Entry, EntryMap, EntryStatus } from "@/models/dailyLog/Entry";
import type { StatusCount } from "@/models/dailyLog/StatusCount";
import type { Day } from "@/shared/lib/days";

/** Names of the statuses, in the order shown to the user. */
export const STATUS_LABELS: Record<EntryStatus, string> = {
  working: "ทำงาน",
  leave: "ลา",
  public_holiday: "วันหยุดราชการ",
};

/** The work column has no separate status field. */
export function describeEntry({ status, note }: Entry): string {
  if (!note.trim()) return STATUS_LABELS[status];
  const label = STATUS_LABELS[status];
  if (status === "working" || note.trimStart().startsWith(label)) return note;
  return `${label} · ${note}`;
}

/** Keep a missing clock time explicit instead of guessing from the normal shift. */
export function dailyHours({ status, startTime, endTime }: Entry): string | undefined {
  if (status !== "working" || (!startTime && !endTime)) return undefined;
  if (!startTime) return `ออก ${endTime}`;
  if (!endTime) return `เข้า ${startTime}`;
  return `${startTime}-${endTime}`;
}

export const STATUSES = Object.keys(STATUS_LABELS) as EntryStatus[];

export const DEFAULT_STATUS: EntryStatus = "working";

export function toEntryMap(entries: Iterable<Entry>): EntryMap {
  const sorted = [...entries].sort((a, b) => (a.day < b.day ? -1 : 1));
  return new Map(sorted.map((entry) => [entry.day, entry]));
}

/** Use actual shifts, including extra workdays, relative to the day being edited. */
export function previousWorkEntry(entries: EntryMap, target: Entry): Entry | undefined {
  if (target.status !== "working" || target.note !== "") return;
  let previous: Entry | undefined;
  for (const entry of entries.values()) {
    if (entry.day >= target.day) break;
    if (entry.status === "working" && entry.note.trim()) previous = entry;
  }
  return previous;
}

export function withEntry(entries: EntryMap, entry: Entry): EntryMap {
  return toEntryMap([...withoutDay(entries, entry.day).values(), entry]);
}

export function withoutDay(entries: EntryMap, day: Day): EntryMap {
  return toEntryMap([...entries.values()].filter((entry) => entry.day !== day));
}

/** How many of the days are recorded with each status, in display order. */
export function countStatuses(days: Day[], entries: EntryMap): StatusCount[] {
  return STATUSES.map((status) => ({
    status,
    label: STATUS_LABELS[status],
    count: days.filter((day) => entries.get(day)?.status === status).length,
  }));
}

/** Entries from `start` to `end`. An empty bound means no limit. */
export function entriesInRange(entries: EntryMap, start: Day, end: Day): Entry[] {
  return [...entries.values()].filter(
    ({ day }) => (!start || day >= start) && (!end || day <= end),
  );
}
