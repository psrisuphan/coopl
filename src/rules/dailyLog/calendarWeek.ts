import type { CalendarDay } from "@/models/dailyLog/CalendarDay";
import type { CalendarWeek } from "@/models/dailyLog/CalendarWeek";
import type { EntryMap } from "@/models/dailyLog/Entry";
import { type Day, today, weekdayOf } from "@/shared/lib/days";
import {
  formatShortThaiDate,
  formatThaiDateWithWeekday,
  SHORT_WEEKDAY_NAMES,
} from "@/shared/lib/thaiDate";
import { dayKind } from "./calendar";
import { STATUS_LABELS } from "./entries";
import { holidayName, summarizeRecording } from "./workdays";

/** Prepare one day for the calendar. `shownDays` are the days that are not filler. */
export function describeDay(day: Day, entries: EntryMap, shownDays: Day[]): CalendarDay {
  const entry = entries.get(day);
  const statusLabel = entry && STATUS_LABELS[entry.status];
  const text = entry ? entry.note || statusLabel : holidayName(day);
  const dayOfMonth = Number(day.slice(-2));
  const facts = [formatThaiDateWithWeekday(day), statusLabel ?? "ยังไม่ได้บันทึก", text];

  return {
    day,
    kind: dayKind(day, entries),
    label: dayOfMonth === 1 ? formatShortThaiDate(day) : String(dayOfMonth),
    weekday: SHORT_WEEKDAY_NAMES[weekdayOf(day)] ?? "",
    text,
    isRecorded: entry !== undefined,
    isToday: day === today(),
    isFuture: day > today(),
    isOutside: !shownDays.includes(day),
    description: [...new Set(facts)].filter(Boolean).join(" · "),
  };
}

export function describeWeek(week: Day[], entries: EntryMap, shownDays: Day[]): CalendarWeek {
  const { recorded, total } = summarizeRecording(week, entries);
  const [firstDay = "", lastDay = ""] = [week[0], week.at(-1)];
  return {
    days: week.map((day) => describeDay(day, entries, shownDays)),
    title: `${formatShortThaiDate(firstDay)} – ${formatShortThaiDate(lastDay)}`,
    summary: total ? `บันทึกแล้ว ${recorded}/${total} วัน` : "ไม่มีวันทำงานในสัปดาห์นี้",
    isCurrent: week.includes(today()),
  };
}
