import type { IconName } from "@/shared/models/IconName";
import type { CalendarDay } from "../../models/CalendarDay";

/** The icon that says what kind of day it is. */
export function dayIcon({ kind, isRecorded }: CalendarDay): IconName {
  if (isRecorded) return "check_circle";
  if (kind === "holiday") return "flag";
  return kind === "weekend" ? "weekend" : "radio_button_unchecked";
}
