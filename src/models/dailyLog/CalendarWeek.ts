import type { CalendarDay } from "./CalendarDay";

/** Sunday to Saturday. */
export interface CalendarWeek {
  days: CalendarDay[];
  /** "20 ธ.ค. – 26 ธ.ค." */
  title: string;
  /** "บันทึกแล้ว 3/5 วัน" */
  summary: string;
  isReserveOnly: boolean;
  isCurrent: boolean;
}
