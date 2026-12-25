import type { ProfileDetails } from "@/models/account/Profile";
import type { Updater } from "@/shared/lib/updater";

export type SaveStatus = "idle" | "saving" | "failed";

interface Dependencies {
  details: ProfileDetails;
  updateDetails: Updater<ProfileDetails>;
  setStatus: (status: SaveStatus) => void;
  saveProfile: (details: ProfileDetails) => Promise<void>;
  onSaved: () => void;
}

/** What happens when the user types in the profile form or submits it. */
export function createProfileFormHandlers(dependencies: Dependencies) {
  const { details, updateDetails, setStatus, saveProfile, onSaved } = dependencies;

  return {
    change(key: keyof ProfileDetails, value: string) {
      updateDetails((current) => ({ ...current, [key]: value }));
      setStatus("idle");
    },

    async save() {
      setStatus("saving");
      try {
        await saveProfile(details);
        setStatus("idle");
        onSaved();
      } catch (error) {
        console.error(error);
        setStatus("failed");
      }
    },
  };
}
