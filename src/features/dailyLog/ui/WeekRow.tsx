import type { Day } from "@/shared/lib/days";
import type { EntryMap } from "../domain/entry";
import { DayButton } from "./DayButton";
import { SevenColumns } from "./SevenColumns";

interface WeekRowProps {
  week: Day[];
  /** The days being shown; other days of the week are filler. */
  days: Day[];
  entries: EntryMap;
  onOpen: (day: Day) => void;
}

/** Sunday to Saturday, side by side. */
export function WeekRow({ week, days, entries, onOpen }: WeekRowProps) {
  return (
    <SevenColumns>
      {week.map((day) => (
        <DayButton
          key={day}
          day={day}
          entries={entries}
          isOutside={!days.includes(day)}
          onOpen={onOpen}
        />
      ))}
    </SevenColumns>
  );
}
