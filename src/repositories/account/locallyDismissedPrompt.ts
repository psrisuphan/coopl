/** Reuse the original company prompt key to honour earlier dismissals on this device. */
function key(profileId: string) {
  return `coopl:company-prompt:${profileId}`;
}

export const locallyDismissedPrompt = {
  load(profileId: string) {
    try {
      return localStorage.getItem(key(profileId)) === "later";
    } catch {
      return false;
    }
  },
  save(profileId: string) {
    try {
      localStorage.setItem(key(profileId), "later");
    } catch {
      // The controller can still dismiss the prompt for this visit.
    }
  },
};
