import type { Profile } from "@/models/account/Profile";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { displayName, isProfileComplete } from "@/rules/account/profileRules";
import { DEFAULT_WORKING_DAYS } from "@/shared/lib/days";

/** The daily log's view of a profile, or null until the internship dates are set. */
export function toLogOwner(profile: Profile): LogOwner | null {
  if (!isProfileComplete(profile)) return null;
  return {
    id: profile.id,
    name: displayName(profile),
    workingHours: profile.workingHours,
    workingDays: profile.workingDays ?? DEFAULT_WORKING_DAYS,
    period: { start: profile.internshipStart, end: profile.internshipEnd },
  };
}
