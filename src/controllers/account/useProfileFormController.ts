import { useState } from "react";
import { createProfileFormHandlers, type SaveStatus } from "@/handlers/account/profileFormHandlers";
import type { SignedInAccount } from "@/models/account/Account";
import type { ProfileDetails } from "@/models/account/Profile";
import {
  displayName,
  findProfileProblem,
  hasChanges,
  isProfileComplete,
  MAX_LENGTHS,
  toggleWeekday,
} from "@/rules/account/profileRules";
import { DEFAULT_WORKING_DAYS } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { shortWeekdayNames, weekdayNames } from "@/shared/lib/localDate";

export type ProfileSection = "internship" | "personal" | "company" | "education";

/** State and actions of the profile form. */
export function useProfileFormController(
  { profile, saveProfile }: SignedInAccount,
  onSaved: () => void,
  initialSection: ProfileSection = "internship",
) {
  const { language, t } = useLanguage();
  const [details, setDetails] = useState<ProfileDetails>(profile);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [section, setSection] = useState<ProfileSection>(initialSection);
  // Agreeing to the privacy notice is part of setting up, not of later edits.
  const isFirstTime = !isProfileComplete(profile);
  const [hasAgreed, setHasAgreed] = useState(!isFirstTime);
  const [isReadingPolicy, setIsReadingPolicy] = useState(false);

  const selected = details.workingDays ?? DEFAULT_WORKING_DAYS;
  const problem = findProfileProblem(details);
  const isSaving = status === "saving";
  const hasUnsavedChanges = !isFirstTime && hasChanges(profile, details);
  const { change, save } = createProfileFormHandlers({
    details,
    isSaving,
    updateDetails: setDetails,
    setStatus,
    saveProfile,
    onSaved,
  });

  return {
    /** Props of the control for one part of the profile. */
    field: (key: keyof ProfileDetails) => ({
      value: details[key] ?? "",
      onChange: (value: string) => change(key, value),
    }),
    weekdays: weekdayNames(language).map((name, index) => ({
      name,
      label: shortWeekdayNames(language)[index],
      checked: selected.includes(String(index)),
      toggle: () => change("workingDays", toggleWeekday(selected, index)),
    })),
    scheduleError: problem === "invalid-working-days",
    hasScheduleError: problem === "end-before-start" || problem === "invalid-working-days",
    maxLengths: MAX_LENGTHS,
    periodError: problem === "end-before-start" ? t("account.profile.periodError") : undefined,
    isFirstTime,
    isSaving,
    section,
    setSection,
    profileName: displayName(profile),
    profileEmail: profile.email,
    hasUnsavedChanges,
    hasAgreed,
    setHasAgreed,
    isReadingPolicy,
    openPolicy: () => setIsReadingPolicy(true),
    closePolicy: () => setIsReadingPolicy(false),
    acceptPolicy() {
      setHasAgreed(true);
      setIsReadingPolicy(false);
    },
    canSave: !problem && hasAgreed && !isSaving && (isFirstTime || hasUnsavedChanges),
    save,
    hasFailed: status === "failed",
    submitLabel: isSaving
      ? t("account.profile.saving")
      : isFirstTime ? t("account.profile.startUsing") : t("account.profile.save"),
  };
}
