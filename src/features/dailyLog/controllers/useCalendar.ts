import { useState } from "react";
import { addMonths, daysBetween, monthOf, monthRange, today } from "@/shared/lib/days";
import { formatThaiDateRange, formatThaiMonth } from "@/shared/lib/thaiDate";
import { internshipWeeks, monthWeeks } from "../domain/calendar";
import { clampToPeriod, type InternshipPeriod } from "../domain/internship";

export type CalendarView = "month" | "internship";

/** Which days the calendar shows, and moving between them. */
export function useCalendar(period: InternshipPeriod) {
  const [view, setView] = useState<CalendarView>("month");
  const [month, setMonth] = useState(() => monthOf(clampToPeriod(today(), period)));
  const isMonth = view === "month";
  const range = isMonth ? monthRange(month) : period;

  return {
    view,
    setView,
    title: isMonth ? formatThaiMonth(month) : formatThaiDateRange(period.start, period.end),
    weeks: isMonth ? monthWeeks(month) : internshipWeeks(period),
    /** The days that count towards the summary, without the filler days. */
    days: daysBetween(range.start, range.end),
    showPreviousMonth: () => setMonth((current) => addMonths(current, -1)),
    showNextMonth: () => setMonth((current) => addMonths(current, 1)),
    showCurrentMonth: () => setMonth(monthOf(clampToPeriod(today(), period))),
  };
}
