import { displayName, isProfileComplete, type Profile } from "@/features/account/domain/profile";
import type { LogOwner } from "@/features/dailyLog/domain/owner";

/** The daily log's view of a profile, or null until the internship dates are set. */
export function toLogOwner(profile: Profile): LogOwner | null {
  if (!isProfileComplete(profile)) return null;
  return {
    id: profile.id,
    name: displayName(profile),
    period: { start: profile.internshipStart, end: profile.internshipEnd },
  };
}
