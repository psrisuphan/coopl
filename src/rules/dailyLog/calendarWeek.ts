import type { CalendarDay } from "@/models/dailyLog/CalendarDay";
import type { CalendarWeek } from "@/models/dailyLog/CalendarWeek";
import type { EntryMap } from "@/models/dailyLog/Entry";
import type { InternshipPeriod } from "@/models/dailyLog/InternshipPeriod";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";
import { type Day, today } from "@/shared/lib/days";
import { formatDateWithWeekday, formatShortDate, shortWeekdayName } from "@/shared/lib/localDate";
import { dayKind } from "./calendar";
import { statusLabel } from "./entries";
import { isDuringInternship } from "./internship";
import { holidayName, isScheduledWeekday, summarizeRecording } from "./workdays";

function describeDay(
  day: Day,
  entries: EntryMap,
  range: InternshipPeriod,
  now: Day,
  reserve?: InternshipPeriod,
  workingDays?: string,
  language: Language = "th",
): CalendarDay {
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const entry = entries.get(day);
  const statusText = entry && statusLabel(entry.status, language);
  const holiday = holidayName(day, language);
  const text = entry ? entry.note || statusText : holiday;
  const dayOfMonth = Number(day.slice(-2));
  const isReserve = !!reserve && isDuringInternship(day, reserve);
  const isOutside = !isReserve && !isDuringInternship(day, range);
  const isDayOff = !isScheduledWeekday(day, workingDays);
  const facts = [
    formatDateWithWeekday(day, language),
    isReserve
      ? t("log.calendar.reserve")
      : reserve && isOutside ? t("log.calendar.outside") : undefined,
    isDayOff ? t("log.calendar.dayOff") : undefined,
    statusText ?? (isDayOff || holiday ? undefined : t("log.calendar.unrecorded")),
    text,
  ];

  return {
    day,
    isDayOff,
    kind: dayKind(day, entries, workingDays),
    label: dayOfMonth === 1 ? formatShortDate(day, language) : String(dayOfMonth),
    weekday: shortWeekdayName(day, language),
    text,
    isRecorded: entry !== undefined,
    isToday: day === now,
    isFuture: day > now,
    isOutside,
    isReserve,
    reserveBoundary: day === reserve?.start
      ? `${formatShortDate(reserve.start, language)} – ${formatShortDate(reserve.end, language)}`
      : undefined,
    description: [...new Set(facts)].filter(Boolean).join(" · "),
  };
}

/** Only the weekly internship view supplies a reserve range. */
export function describeWeek(
  week: Day[],
  entries: EntryMap,
  range: InternshipPeriod,
  reserve?: InternshipPeriod,
  workingDays?: string,
  language: Language = "th",
): CalendarWeek {
  const now = today();
  const counted = week.filter((day) => isDuringInternship(day, range));
  const { recorded, total } = summarizeRecording(counted, entries, workingDays);
  const isReserveOnly = !!reserve && counted.length === 0;
  const [firstDay = "", lastDay = ""] = [week[0], week.at(-1)];
  return {
    days: week.map((day) => describeDay(day, entries, range, now, reserve, workingDays, language)),
    title: `${formatShortDate(firstDay, language)} – ${formatShortDate(lastDay, language)}`,
    summary: isReserveOnly
      ? translate(language, "log.calendar.reserve")
      : total
        ? translate(language, "log.calendar.recordedSummary", { recorded, total })
        : translate(language, "log.calendar.noWorkdays"),
    isReserveOnly,
    isCurrent: week.includes(now),
  };
}
