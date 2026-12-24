import type { EntryStatus } from "./Entry";

/** How a day looks on the calendar. */
export type DayKind = EntryStatus | "holiday" | "weekend" | "unrecorded";
