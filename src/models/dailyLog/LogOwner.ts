import type { InternshipPeriod } from "./InternshipPeriod";

/** Whose log it is. */
export interface LogOwner {
  /** Id of the profile, which owns the entries. */
  id: string;
  name: string;
  period: InternshipPeriod;
  workingDays: string;
  workingHours?: string;
}
