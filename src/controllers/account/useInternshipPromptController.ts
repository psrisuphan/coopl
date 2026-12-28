import { useState } from "react";
import { locallyDismissedPrompt } from "@/containers/account";
import type { Profile } from "@/models/account/Profile";

export function useInternshipPromptController(profile: Profile) {
  const [editing, setEditing] = useState(false);
  const [dismissed, setDismissed] = useState(() => locallyDismissedPrompt.load(profile.id));
  return {
    editing, setEditing,
    visible: !dismissed && !profile.companyTh && !profile.companyEn,
    dismiss() {
      setDismissed(true);
      locallyDismissedPrompt.save(profile.id);
    },
  };
}
