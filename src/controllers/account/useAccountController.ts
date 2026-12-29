import { useEffect, useState } from "react";
import { accountService } from "@/containers/account";
import type { Account, AccountState } from "@/models/account/Account";
import type { Profile } from "@/models/account/Profile";

/** Follows who is signed in, and loads their profile. */
export function useAccountController(signInFailed: boolean): Account {
  // undefined until we know whether someone is signed in
  const [userId, setUserId] = useState<string | null>();
  const [loadedAccount, setLoadedAccount] = useState<{ userId: string; profile: Profile } | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [signingIn, setSigningIn] = useState(false);
  const [localSignInFailed, setLocalSignInFailed] = useState(false);
  const isAvailable = accountService.isSignInAvailable();

  useEffect(
    () => (isAvailable ? accountService.watchUserId(setUserId) : undefined),
    [isAvailable],
  );

  useEffect(() => {
    setLoadedAccount(null);
    setHasFailed(false);
    if (!userId) return;

    let isCurrent = true;
    accountService.openAccount(userId).then(
      (loaded) => isCurrent && setLoadedAccount({ userId, profile: loaded }),
      (error) => {
        console.error(error);
        if (isCurrent) setHasFailed(true);
      },
    );
    return () => {
      isCurrent = false;
    };
  }, [userId, attempt]);

  async function signIn() {
    if (signingIn) return;
    setLocalSignInFailed(false);
    setSigningIn(true);
    try {
      await accountService.signIn();
    } catch (error) {
      console.error(error);
      setSigningIn(false);
      setLocalSignInFailed(true);
    }
  }

  function currentState(): AccountState {
    if (!isAvailable) return { status: "unavailable" };
    if (userId === null) return { status: "signed-out", signInFailed: signInFailed || localSignInFailed };
    if (userId && hasFailed) {
      return { status: "failed", userId, retry: () => setAttempt((count) => count + 1) };
    }
    if (!userId || loadedAccount?.userId !== userId) return { status: "loading", userId };
    const { profile } = loadedAccount;
    return {
      status: "signed-in",
      userId,
      profile,
      saveProfile: async (details) => {
        const saved = await accountService.updateProfile(userId, details, profile);
        setLoadedAccount((current) => current?.userId === userId ? { userId, profile: saved } : current);
      },
    };
  }

  return {
    ...currentState(),
    signIn,
    signingIn,
    signOut: accountService.signOut,
  };
}
