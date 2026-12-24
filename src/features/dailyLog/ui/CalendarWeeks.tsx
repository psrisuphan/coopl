import { today, type Day } from "@/shared/lib/days";
import { formatShortThaiDate, SHORT_WEEKDAY_NAMES } from "@/shared/lib/thaiDate";
import type { CalendarView } from "../controllers/useCalendar";
import type { EntryMap } from "../domain/entry";
import { summarizeRecording } from "../domain/workdays";
import styles from "./CalendarWeeks.module.css";
import { SevenColumns } from "./SevenColumns";
import { WeekRow } from "./WeekRow";

interface CalendarWeeksProps {
  view: CalendarView;
  weeks: Day[][];
  days: Day[];
  entries: EntryMap;
  onOpen: (day: Day) => void;
}

/** A ref: brings the current week into view when the long list appears. */
function scrollIntoView(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "center" });
}

/** The calendar itself. The internship view also sums up every week. */
export function CalendarWeeks({ view, weeks, days, entries, onOpen }: CalendarWeeksProps) {
  return (
    <div className={styles.weeks}>
      <SevenColumns>
        {SHORT_WEEKDAY_NAMES.map((name) => (
          // Every day button already says its weekday.
          <span key={name} className={styles.weekday} aria-hidden="true">
            {name}
          </span>
        ))}
      </SevenColumns>
      {weeks.map((week) => {
        const isList = view === "internship";
        return (
          <section
            key={week[0]}
            ref={isList && week.includes(today()) ? scrollIntoView : undefined}
          >
            {isList && <WeekHeading week={week} entries={entries} />}
            <WeekRow week={week} days={days} entries={entries} onOpen={onOpen} />
          </section>
        );
      })}
    </div>
  );
}

function WeekHeading({ week, entries }: { week: Day[]; entries: EntryMap }) {
  const { recorded, total } = summarizeRecording(week, entries);
  const [firstDay = "", lastDay = ""] = [week[0], week.at(-1)];

  return (
    <h3 className={styles.heading}>
      {formatShortThaiDate(firstDay)} – {formatShortThaiDate(lastDay)}
      {week.includes(today()) && <strong> สัปดาห์นี้</strong>}
      <span>{total ? `บันทึกแล้ว ${recorded}/${total} วัน` : "ไม่มีวันทำงาน"}</span>
    </h3>
  );
}
