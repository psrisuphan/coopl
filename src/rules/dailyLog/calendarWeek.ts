import type { CalendarDay } from "@/models/dailyLog/CalendarDay";
import type { CalendarWeek } from "@/models/dailyLog/CalendarWeek";
import type { EntryMap } from "@/models/dailyLog/Entry";
import type { InternshipPeriod } from "@/models/dailyLog/InternshipPeriod";
import { type Day, today, weekdayOf } from "@/shared/lib/days";
import {
  formatShortThaiDate,
  formatThaiDateWithWeekday,
  SHORT_WEEKDAY_NAMES,
} from "@/shared/lib/thaiDate";
import { dayKind } from "./calendar";
import { STATUS_LABELS } from "./entries";
import { isDuringInternship } from "./internship";
import { holidayName, isScheduledWeekday, summarizeRecording } from "./workdays";

function describeDay(
  day: Day,
  entries: EntryMap,
  range: InternshipPeriod,
  now: Day,
  reserve?: InternshipPeriod,
  workingDays?: string,
): CalendarDay {
  const entry = entries.get(day);
  const statusLabel = entry && STATUS_LABELS[entry.status];
  const text = entry ? entry.note || statusLabel : holidayName(day);
  const dayOfMonth = Number(day.slice(-2));
  const isReserve = !!reserve && isDuringInternship(day, reserve);
  const isOutside = !isReserve && !isDuringInternship(day, range);
  const isDayOff = !isScheduledWeekday(day, workingDays);
  const facts = [
    formatThaiDateWithWeekday(day),
    isReserve ? "ช่วงสำรอง" : reserve && isOutside ? "นอกช่วงฝึกงาน" : undefined,
    isDayOff ? "วันหยุดตามตาราง" : undefined,
    statusLabel ?? (isDayOff || holidayName(day) ? undefined : "ยังไม่ได้บันทึก"),
    text,
  ];

  return {
    day,
    isDayOff,
    kind: dayKind(day, entries, workingDays),
    label: dayOfMonth === 1 ? formatShortThaiDate(day) : String(dayOfMonth),
    weekday: SHORT_WEEKDAY_NAMES[weekdayOf(day)] ?? "",
    text,
    isRecorded: entry !== undefined,
    isToday: day === now,
    isFuture: day > now,
    isOutside,
    isReserve,
    reserveBoundary: day === reserve?.start
      ? `${formatShortThaiDate(reserve.start)} – ${formatShortThaiDate(reserve.end)}`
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
): CalendarWeek {
  const now = today();
  const counted = week.filter((day) => isDuringInternship(day, range));
  const { recorded, total } = summarizeRecording(counted, entries, workingDays);
  const isReserveOnly = !!reserve && counted.length === 0;
  const [firstDay = "", lastDay = ""] = [week[0], week.at(-1)];
  return {
    days: week.map((day) => describeDay(day, entries, range, now, reserve, workingDays)),
    title: `${formatShortThaiDate(firstDay)} – ${formatShortThaiDate(lastDay)}`,
    summary: isReserveOnly
      ? "ช่วงสำรอง"
      : total ? `บันทึกแล้ว ${recorded}/${total} วัน` : "ไม่มีวันทำงานในสัปดาห์นี้",
    isReserveOnly,
    isCurrent: week.includes(now),
  };
}
