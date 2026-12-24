import type { InternshipPeriod } from "./internship";

/** Whose log it is. */
export interface LogOwner {
  /** Id of the profile, which owns the entries. */
  id: string;
  name: string;
  period: InternshipPeriod;
}
