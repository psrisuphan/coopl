import { useState } from "react";
import { createProfileFormHandlers, type SaveStatus } from "@/handlers/account/profileFormHandlers";
import type { SignedInAccount } from "@/models/account/Account";
import type { ProfileDetails } from "@/models/account/Profile";
import {
  findProfileProblem,
  hasChanges,
  isProfileComplete,
  MAX_LENGTHS,
  toggleWeekday,
} from "@/rules/account/profileRules";
import { DEFAULT_WORKING_DAYS } from "@/shared/lib/days";
import { SHORT_WEEKDAY_NAMES, WEEKDAY_NAMES } from "@/shared/lib/thaiDate";

/** State and actions of the profile form. */
export function useProfileFormController(
  { profile, saveProfile }: SignedInAccount,
  onSaved: () => void,
) {
  const [details, setDetails] = useState<ProfileDetails>(profile);
  const [status, setStatus] = useState<SaveStatus>("idle");
  // Agreeing to the privacy notice is part of setting up, not of later edits.
  const isFirstTime = !isProfileComplete(profile);
  const [hasAgreed, setHasAgreed] = useState(!isFirstTime);
  const [isReadingPolicy, setIsReadingPolicy] = useState(false);

  const selected = details.workingDays ?? DEFAULT_WORKING_DAYS;
  const problem = findProfileProblem(details);
  const isSaving = status === "saving";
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
    weekdays: WEEKDAY_NAMES.map((name, index) => ({
      name,
      label: SHORT_WEEKDAY_NAMES[index],
      checked: selected.includes(String(index)),
      toggle: () => change("workingDays", toggleWeekday(selected, index)),
    })),
    usingDefault: details.workingDays === undefined,
    scheduleChanged: details.workingDays !== profile.workingDays,
    confirmDefault: () => change("workingDays", DEFAULT_WORKING_DAYS),
    scheduleError: problem === "invalid-working-days",
    maxLengths: MAX_LENGTHS,
    periodError:
      problem === "end-before-start" ? "วันสิ้นสุดอยู่ก่อนวันเริ่มฝึกงาน ลองตรวจสอบวันที่อีกครั้ง" : undefined,
    isFirstTime,
    isSaving,
    hasAgreed,
    setHasAgreed,
    isReadingPolicy,
    openPolicy: () => setIsReadingPolicy(true),
    closePolicy: () => setIsReadingPolicy(false),
    acceptPolicy() {
      setHasAgreed(true);
      setIsReadingPolicy(false);
    },
    canSave: !problem && hasAgreed && !isSaving && (isFirstTime || hasChanges(profile, details)),
    save,
    hasFailed: status === "failed",
    submitLabel: isSaving ? "กำลังบันทึก…" : isFirstTime ? "เริ่มใช้งาน" : "บันทึกข้อมูล",
  };
}
