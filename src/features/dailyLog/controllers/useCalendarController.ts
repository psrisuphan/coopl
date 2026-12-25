import { useState } from "react";
import type { CalendarView } from "@/models/dailyLog/CalendarView";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { useShortcuts } from "@/shared/hooks/useShortcuts";
import {
  addMonths,
  type Day,
  daysBetween,
  type Month,
  monthOf,
  monthRange,
  monthWeeks,
  today,
} from "@/shared/lib/days";
import { formatThaiDateRange, formatThaiMonth } from "@/shared/lib/thaiDate";
import { internshipWeeks } from "../rules/calendar";
import { describeWeek } from "../rules/calendarWeek";
import { countStatuses } from "../rules/entries";
import { clampToPeriod, countWeeks } from "../rules/internship";
import { summarizeProgress } from "../rules/progressSummary";
import { summarizeRecording } from "../rules/workdays";

/** The whole internship is on one page, so only scroll to today. */
function scrollToToday() {
  document.querySelector('[aria-current="date"]')?.scrollIntoView({ block: "center" });
}

/** State and actions of the calendar page. */
export function useCalendarController({ period }: LogOwner, { entries }: DailyLog) {
  const currentMonth = monthOf(clampToPeriod(today(), period));
  const [view, setView] = useState<CalendarView>("month");
  const [month, setMonth] = useState<Month>(currentMonth);
  const [openDay, setOpenDay] = useState<Day | null>(null);
  const [message, setMessage] = useState("");

  const isMonth = view === "month";
  const shownRange = isMonth ? monthRange(month) : period;
  const shownDays = daysBetween(shownRange.start, shownRange.end);
  const weeks = isMonth ? monthWeeks(month) : internshipWeeks(period);
  const showToday = isMonth ? () => setMonth(currentMonth) : scrollToToday;

  useShortcuts({
    KeyT: showToday,
    ...(isMonth && {
      ArrowLeft: () => setMonth(addMonths(month, -1)),
      ArrowRight: () => setMonth(addMonths(month, 1)),
    }),
  });

  return {
    view,
    setView,
    month,
    setMonth,
    showToday,
    periodText: `ช่วงฝึกงาน ${formatThaiDateRange(period.start, period.end)}`,
    title: isMonth ? formatThaiMonth(month) : formatThaiDateRange(period.start, period.end),
    subtitle: `ช่วงฝึกงาน · ${countWeeks(period)} สัปดาห์`,
    weeks: weeks.map((week) => describeWeek(week, entries, shownDays)),
    recording: summarizeRecording(shownDays, entries),
    statusCounts: countStatuses(shownDays, entries),
    progress: summarizeProgress(period, entries, today()),
    message,
    openDay,
    open(day: Day) {
      setMessage("");
      setOpenDay(day);
    },
    openToday: () => setOpenDay(today()),
    close: () => setOpenDay(null),
    finish(doneMessage: string) {
      setMessage(doneMessage);
      setOpenDay(null);
    },
  };
}

/** Everything the calendar page needs. */
export type CalendarController = ReturnType<typeof useCalendarController>;
