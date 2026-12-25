import type { Profile } from "@/models/account/Profile";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { displayName, isProfileComplete } from "@/rules/account/profileRules";

/** The daily log's view of a profile, or null until the internship dates are set. */
export function toLogOwner(profile: Profile): LogOwner | null {
  if (!isProfileComplete(profile)) return null;
  return {
    id: profile.id,
    name: displayName(profile),
    period: { start: profile.internshipStart, end: profile.internshipEnd },
  };
}
