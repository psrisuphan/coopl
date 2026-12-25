import type { CalendarDay } from "@/models/dailyLog/CalendarDay";
import type { IconName } from "@/shared/models/IconName";

/** The icon that says what kind of day it is. */
export function dayIcon({ kind, isRecorded }: CalendarDay): IconName {
  if (isRecorded) return "check_circle";
  if (kind === "holiday") return "flag";
  return kind === "weekend" ? "weekend" : "radio_button_unchecked";
}
