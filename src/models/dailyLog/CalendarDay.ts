import type { Day } from "@/shared/lib/days";
import type { DayKind } from "./DayKind";

/** One day as the calendar shows it. */
export interface CalendarDay {
  day: Day;
  kind: DayKind;
  /** "25", or "1 ม.ค." on the first of a month. */
  label: string;
  /** "ศ." */
  weekday: string;
  /** What was recorded, or the name of the holiday. */
  text?: string;
  isRecorded: boolean;
  isToday: boolean;
  isDayOff: boolean;
  isFuture: boolean;
  /** A filler day from outside the days being shown. */
  isOutside: boolean;
  isReserve: boolean;
  /** Label placed immediately before the first reserve date. */
  reserveBoundary?: string;
  /** Everything about the day in one sentence, for screen readers and tooltips. */
  description: string;
}
