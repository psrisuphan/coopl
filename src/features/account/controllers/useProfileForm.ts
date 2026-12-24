import { useState } from "react";
import {
  findProfileProblem,
  isProfileComplete,
  type Profile,
  type ProfileDetails,
} from "../domain/profile";

export type SaveStatus = "idle" | "saving" | "saved" | "failed";

/** State and actions of the profile form. */
export function useProfileForm(
  profile: Profile,
  saveProfile: (details: ProfileDetails) => Promise<void>,
) {
  const [details, setDetails] = useState<ProfileDetails>(profile);
  const [status, setStatus] = useState<SaveStatus>("idle");
  // Agreeing to the privacy notice is part of setting up, not of later edits.
  const isFirstTime = !isProfileComplete(profile);
  const [hasAgreed, setHasAgreed] = useState(!isFirstTime);
  const problem = findProfileProblem(details);

  function change(key: keyof ProfileDetails, value: string) {
    setDetails((current) => ({ ...current, [key]: value }));
    setStatus("idle");
  }

  async function save() {
    setStatus("saving");
    try {
      await saveProfile(details);
      setStatus("saved");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  }

  return {
    details,
    change,
    problem,
    isFirstTime,
    hasAgreed,
    setHasAgreed,
    canSave: !problem && hasAgreed && status !== "saving",
    save,
    status,
  };
}
