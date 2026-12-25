import type { DayKind } from "@/models/dailyLog/DayKind";
import type { EntryMap } from "@/models/dailyLog/Entry";
import type { InternshipPeriod } from "@/models/dailyLog/InternshipPeriod";
import {
  addDays,
  type Day,
  DAYS_PER_WEEK,
  isWeekendDay,
  weekFrom,
  weekStart,
} from "@/shared/lib/days";
import { countWeeks } from "./internship";
import { holidayName } from "./workdays";

/** Full weeks, Sunday to Saturday, that cover the internship. */
export function internshipWeeks(period: InternshipPeriod): Day[][] {
  const firstDay = weekStart(period.start);
  return Array.from({ length: countWeeks(period) }, (_, index) =>
    weekFrom(addDays(firstDay, index * DAYS_PER_WEEK)),
  );
}

/** What the user recorded comes first. */
export function dayKind(day: Day, entries: EntryMap): DayKind {
  const entry = entries.get(day);
  if (entry) return entry.status;
  if (holidayName(day)) return "holiday";
  return isWeekendDay(day) ? "weekend" : "unrecorded";
}
