import type { Entry, EntryMap, EntryStatus } from "@/models/dailyLog/Entry";
import type { StatusCount } from "@/models/dailyLog/StatusCount";
import type { Language } from "@/shared/i18n/Language";
import type { MessageKey } from "@/shared/i18n/messages/th";
import { translate } from "@/shared/i18n/translate";
import type { Day } from "@/shared/lib/days";

const STATUS_LABEL_KEYS: Record<EntryStatus, MessageKey> = {
  working: "log.status.working",
  leave: "log.status.leave",
  public_holiday: "log.status.public_holiday",
};

/** Names of the statuses, in the order shown to the user. */
export const STATUS_LABELS: Record<EntryStatus, string> = {
  working: translate("th", STATUS_LABEL_KEYS.working),
  leave: translate("th", STATUS_LABEL_KEYS.leave),
  public_holiday: translate("th", STATUS_LABEL_KEYS.public_holiday),
};

/** Names of the statuses in the interface language. */
export function statusLabel(status: EntryStatus, language: Language = "th"): string {
  return translate(language, STATUS_LABEL_KEYS[status]);
}

/** The work column has no separate status field. */
export function describeEntry({ status, note }: Entry, language: Language = "th"): string {
  const label = statusLabel(status, language);
  if (!note.trim()) return label;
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
export function countStatuses(days: Day[], entries: EntryMap, language: Language = "th"): StatusCount[] {
  return STATUSES.map((status) => ({
    status,
    label: statusLabel(status, language),
    count: days.filter((day) => entries.get(day)?.status === status).length,
  }));
}

/** Entries from `start` to `end`. An empty bound means no limit. */
export function entriesInRange(entries: EntryMap, start: Day, end: Day): Entry[] {
  return [...entries.values()].filter(
    ({ day }) => (!start || day >= start) && (!end || day <= end),
  );
}
