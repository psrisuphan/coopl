import type { CalendarWeek } from "@/models/dailyLog/CalendarWeek";
import { Panel } from "@/shared/components/Panel/Panel";
import type { Day } from "@/shared/lib/days";
import styles from "./MonthView.module.css";

interface MonthViewProps {
  weeks: CalendarWeek[];
  onOpen: (day: Day) => void;
}

/** A month as a wall calendar. Clicking a day opens its record. */
export function MonthView({ weeks, onOpen }: MonthViewProps) {
  return (
    <Panel>
      <div className={styles.month}>
        {weeks[0]?.days.map(({ day, weekday, isDayOff }) => (
          // Every day button already says its weekday.
          <span key={day} className={styles.weekday} data-off={isDayOff || undefined} aria-hidden="true">
            {weekday}
          </span>
        ))}
        {weeks.flatMap(({ days }) =>
          days.map((day) => (
            <button
              key={day.day}
              type="button"
              className={styles.day}
              data-off={day.isDayOff || undefined}
              data-kind={day.kind}
              data-outside={day.isOutside || undefined}
              aria-current={day.isToday ? "date" : undefined}
              aria-label={day.description}
              title={day.text}
              onClick={() => onOpen(day.day)}
            >
              <span className={styles.number}>
                <DayLabel label={day.label} />
              </span>
              {day.text && (
                <span className={styles.entry} data-status={day.kind}>
                  {day.text}
                </span>
              )}
            </button>
          )),
        )}
      </div>
    </Panel>
  );
}

function DayLabel({ label }: { label: string }) {
  const [number, month] = label.split(" ");
  return (
    <>
      {number}
      {month && <span className={styles.monthName}> {month}</span>}
    </>
  );
}
