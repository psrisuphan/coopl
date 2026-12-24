import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Profile, ProfileDetails } from "../domain/profile";
import {
  isSignInAvailable,
  signInWithGoogle,
  signOut,
  watchUserId,
} from "../repositories/authRepository";
import { openAccount, updateProfile } from "../services/accountService";

type AccountState =
  /** This build has no database, so there is nothing to sign in to. */
  | { status: "unavailable" }
  | { status: "loading" }
  /** `signInFailed` when the user just came back from a sign-in that broke. */
  | { status: "signed-out"; signInFailed: boolean }
  /** Signed in, but the profile could not be loaded. */
  | { status: "failed"; retry: () => void }
  | {
      status: "signed-in";
      profile: Profile;
      saveProfile: (details: ProfileDetails) => Promise<void>;
    };

export type Account = AccountState & {
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

export type SignedInAccount = Extract<Account, { status: "signed-in" }>;

const AccountContext = createContext<Account | null>(null);

function useAccountState(signInFailed: boolean): AccountState {
  // undefined until we know whether someone is signed in
  const [userId, setUserId] = useState<string | null>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => (isSignInAvailable() ? watchUserId(setUserId) : undefined), []);

  useEffect(() => {
    setProfile(null);
    setHasFailed(false);
    if (!userId) return;

    let isCurrent = true;
    openAccount(userId).then(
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

  if (!isSignInAvailable()) return { status: "unavailable" };
  if (userId === null) return { status: "signed-out", signInFailed };
  if (hasFailed) return { status: "failed", retry: () => setAttempt((count) => count + 1) };
  if (!userId || !profile) return { status: "loading" };
  return {
    status: "signed-in",
    profile,
    saveProfile: async (details) => setProfile(await updateProfile(userId, details)),
  };
}

interface AccountProviderProps {
  signInFailed: boolean;
  children: ReactNode;
}

/** Makes the signed-in account available to every page. */
export function AccountProvider({ signInFailed, children }: AccountProviderProps) {
  const state = useAccountState(signInFailed);
  return (
    <AccountContext value={{ ...state, signIn: signInWithGoogle, signOut }}>
      {children}
    </AccountContext>
  );
}

export function useAccount(): Account {
  const account = useContext(AccountContext);
  if (!account) throw new Error("useAccount needs an AccountProvider above it");
  return account;
}
