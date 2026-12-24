import type { EntryStatus } from "./Entry";

/** How many days are recorded with one status. */
export interface StatusCount {
  status: EntryStatus;
  label: string;
  count: number;
}
