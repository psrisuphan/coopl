import { useEffect, useState } from "react";
import { accountService } from "@/containers/account";
import type { Account, AccountState } from "@/models/account/Account";
import type { Profile } from "@/models/account/Profile";

/** Follows who is signed in, and loads their profile. */
export function useAccountController(signInFailed: boolean): Account {
  // undefined until we know whether someone is signed in
  const [userId, setUserId] = useState<string | null>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const isAvailable = accountService.isSignInAvailable();

  useEffect(
    () => (isAvailable ? accountService.watchUserId(setUserId) : undefined),
    [isAvailable],
  );

  useEffect(() => {
    setProfile(null);
    setHasFailed(false);
    if (!userId) return;

    let isCurrent = true;
    accountService.openAccount(userId).then(
      (loaded) => isCurrent && setProfile(loaded),
      (error) => {
        console.error(error);
        if (isCurrent) setHasFailed(true);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [userId, attempt]);

  function currentState(): AccountState {
    if (!isAvailable) return { status: "unavailable" };
    if (userId === null) return { status: "signed-out", signInFailed };
    if (hasFailed) return { status: "failed", retry: () => setAttempt((count) => count + 1) };
    if (!userId || !profile) return { status: "loading" };
    return {
      status: "signed-in",
      profile,
      saveProfile: async (details) =>
        setProfile(await accountService.updateProfile(userId, details)),
    };
  }

  return {
    ...currentState(),
    signIn: accountService.signIn,
    signOut: accountService.signOut,
  };
}
