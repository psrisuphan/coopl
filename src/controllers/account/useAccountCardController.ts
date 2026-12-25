import { useState } from "react";
import { useAccount } from "./accountContext";

/** The account card in the sidebar, and the profile window it opens. */
export function useAccountCardController() {
  const account = useAccount();
  const [isEditing, setIsEditing] = useState(false);

  return {
    account,
    /** Google's name, as the card shows which account is in use. */
    accountName:
      account.status === "signed-in" ? account.profile.googleName || account.profile.email : "",
    isEditing,
    openProfile: () => setIsEditing(true),
    closeProfile: () => setIsEditing(false),
  };
}
