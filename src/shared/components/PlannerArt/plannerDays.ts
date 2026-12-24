import { isWeekendDay, monthOf, monthWeeks, today } from "@/shared/lib/days";

/** The days of this month, as the illustration shows them. */
export function plannerDays() {
  const now = today();
  return monthWeeks(monthOf(now))
    .flat()
    .map((day) => {
      const isThisMonth = monthOf(day) === monthOf(now);
      return {
        day,
        number: Number(day.slice(-2)),
        look: !isThisMonth
          ? "outside"
          : day === now
            ? "today"
            : day < now
              ? "past"
              : isWeekendDay(day)
                ? "weekend"
                : "future",
      };
    });
}
