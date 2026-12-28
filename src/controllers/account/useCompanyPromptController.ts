import { useState } from "react";

export function useCompanyPromptController(profileId: string) {
  const key = `coopl:company-prompt:${profileId}`;
  const [editing, setEditing] = useState(false);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return localStorage.getItem(key) === "later";
    } catch {
      return false;
    }
  });

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(key, "later");
    } catch {
      // Still dismiss for this visit when browser storage is blocked.
    }
  }

  return { editing, setEditing, dismissed, dismiss };
}
