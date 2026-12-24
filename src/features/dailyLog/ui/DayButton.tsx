import { today, type Day } from "@/shared/lib/days";
import { formatShortThaiDate, formatThaiDateWithWeekday } from "@/shared/lib/thaiDate";
import { dayKind } from "../domain/calendar";
import { STATUS_LABELS, type EntryMap } from "../domain/entry";
import { holidayName } from "../domain/workdays";
import styles from "./DayButton.module.css";

interface DayButtonProps {
  day: Day;
  entries: EntryMap;
  /** A filler day from outside the days being shown. */
  isOutside: boolean;
  onOpen: (day: Day) => void;
}

/** One day of the calendar. Clicking it opens that day's record. */
export function DayButton({ day, entries, isOutside, onOpen }: DayButtonProps) {
  const entry = entries.get(day);
  const text = entry ? entry.note || STATUS_LABELS[entry.status] : holidayName(day);
  const description = [
    formatThaiDateWithWeekday(day),
    entry ? STATUS_LABELS[entry.status] : "ยังไม่ได้บันทึก",
    text,
  ];
  // The first of a month shows its name, so that months are easy to tell apart.
  const dayOfMonth = Number(day.slice(-2));

  return (
    <button
      type="button"
      className={styles.day}
      data-status={dayKind(day, entries)}
      data-outside={isOutside || undefined}
      aria-current={day === today() ? "date" : undefined}
      aria-label={[...new Set(description)].filter(Boolean).join(" · ")}
      onClick={() => onOpen(day)}
    >
      <span className={styles.number}>
        {dayOfMonth === 1 ? formatShortThaiDate(day) : dayOfMonth}
      </span>
      {text && <span className={styles.text}>{text}</span>}
    </button>
  );
}
