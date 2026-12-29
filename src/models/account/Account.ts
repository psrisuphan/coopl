import type { Profile, ProfileDetails } from "./Profile";

/** This build has no database, so there is nothing to sign in to. */
interface UnavailableAccount {
  status: "unavailable";
}

interface LoadingAccount {
  status: "loading";
  userId?: string;
}

interface SignedOutAccount {
  status: "signed-out";
  /** The user just came back from a sign-in that broke. */
  signInFailed: boolean;
}

/** Signed in, but the profile could not be loaded. */
interface FailedAccount {
  status: "failed";
  userId: string;
  retry: () => void;
}

interface SignedInState {
  status: "signed-in";
  userId: string;
  profile: Profile;
  saveProfile: (details: ProfileDetails) => Promise<void>;
}

export type AccountState =
  | UnavailableAccount
  | LoadingAccount
  | SignedOutAccount
  | FailedAccount
  | SignedInState;

interface AccountActions {
  signIn: () => Promise<void>;
  /** True while the browser is being sent to the sign-in provider. */
  signingIn: boolean;
  signOut: () => Promise<void>;
}

export type Account = AccountState & AccountActions;
export type SignedInAccount = SignedInState & AccountActions;
