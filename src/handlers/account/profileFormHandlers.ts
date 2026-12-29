import type { ProfileDetails, ProfileField } from "@/models/account/Profile";
import type { Updater } from "@/shared/lib/updater";
import type { ProfileContact } from "@/shared/models/ProfileContact";

export type SaveStatus = "idle" | "saving" | "failed";

interface Dependencies {
  details: ProfileDetails;
  isSaving: boolean;
  updateDetails: Updater<ProfileDetails>;
  setStatus: (status: SaveStatus) => void;
  saveProfile: (details: ProfileDetails) => Promise<void>;
  onSaved: () => void;
}

/** What happens when the user types in the profile form or submits it. */
export function createProfileFormHandlers(dependencies: Dependencies) {
  const { details, updateDetails, setStatus, saveProfile, onSaved } = dependencies;

  return {
    change(key: ProfileField, value: string) {
      if (dependencies.isSaving) return;
      updateDetails((current) => ({ ...current, [key]: value }));
      setStatus("idle");
    },

    changeContacts(update: (contacts: ProfileContact[]) => ProfileContact[]) {
      if (dependencies.isSaving) return;
      updateDetails((current) => ({ ...current, contacts: update(current.contacts ?? []) }));
      setStatus("idle");
    },

    async save() {
      if (dependencies.isSaving) return;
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
