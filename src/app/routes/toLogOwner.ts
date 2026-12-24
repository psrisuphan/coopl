import type { Profile } from "@/features/account/models/Profile";
import { displayName, isProfileComplete } from "@/features/account/rules/profileRules";
import type { LogOwner } from "@/features/dailyLog/models/LogOwner";

/** The daily log's view of a profile, or null until the internship dates are set. */
export function toLogOwner(profile: Profile): LogOwner | null {
  if (!isProfileComplete(profile)) return null;
  return {
    id: profile.id,
    name: displayName(profile),
    period: { start: profile.internshipStart, end: profile.internshipEnd },
  };
}
