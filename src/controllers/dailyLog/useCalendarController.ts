import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import type { CalendarView } from "@/models/dailyLog/CalendarView";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { internshipWeeks, requestedLogDay, reservePeriod } from "@/rules/dailyLog/calendar";
import { describeWeek } from "@/rules/dailyLog/calendarWeek";
import { countStatuses } from "@/rules/dailyLog/entries";
import { clampToPeriod, countWeeks } from "@/rules/dailyLog/internship";
import { summarizeProgress } from "@/rules/dailyLog/progressSummary";
import { summarizeRecording } from "@/rules/dailyLog/workdays";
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

/** The whole internship is on one page, so only scroll to today. */
function scrollToToday() {
  document.querySelector('[aria-current="date"]')?.scrollIntoView({ block: "center" });
}

/** State and actions of the calendar page. */
export function useCalendarController({ period, workingDays }: LogOwner, { entries }: DailyLog) {
  const now = today();
  const currentMonth = monthOf(clampToPeriod(now, period));
  const [params, setParams] = useSearchParams();
  const target = requestedLogDay(params.get("day"), period, now);
  const [view, setView] = useState<CalendarView>("month");
  const [month, setMonth] = useState<Month>(currentMonth);
  const [openDay, setOpenDay] = useState<Day | null>(null);
  const [message, setMessage] = useState("");

  // EntriesGate mounts this controller only once the owner's log is available.
  useEffect(() => {
    if (!params.has("day")) return;
    if (target) {
      setView("month");
      setMonth(monthOf(target));
      setMessage("");
      setOpenDay(target);
    }
    const remaining = new URLSearchParams(params);
    remaining.delete("day");
    setParams(remaining, { replace: true, preventScrollReset: true });
  }, [params, setParams, target]);

  const isMonth = view === "month";
  const shownRange = isMonth ? monthRange(month) : period;
  const shownDays = daysBetween(shownRange.start, shownRange.end);
  const weeks = isMonth ? monthWeeks(month) : internshipWeeks(period);
  const reserve = isMonth ? undefined : reservePeriod(period);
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
    weeks: weeks.map((week) => describeWeek(week, entries, shownRange, reserve, workingDays)),
    recording: summarizeRecording(shownDays, entries, workingDays),
    statusCounts: countStatuses(shownDays, entries),
    progress: summarizeProgress(period, entries, now, workingDays),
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
