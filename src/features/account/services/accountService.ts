import type { Profile, ProfileDetails } from "@/models/account/Profile";
import type { AuthRepository } from "../interfaces/AuthRepository";
import type { ProfileRepository } from "../interfaces/ProfileRepository";
import { findProfileProblem, tidyDetails } from "../rules/profileRules";

export function createAccountService(auth: AuthRepository, profiles: ProfileRepository) {
  return {
    isSignInAvailable: auth.isAvailable,
    watchUserId: auth.watchUserId,
    signIn: auth.signInWithGoogle,
    signOut: auth.signOut,

    /** Prepares the account after signing in, and returns its profile. */
    async openAccount(userId: string): Promise<Profile> {
      await profiles.ensure();
      return profiles.load(userId);
    },

    async updateProfile(userId: string, details: ProfileDetails): Promise<Profile> {
      const problem = findProfileProblem(details);
      if (problem) throw new Error(`Refusing to save a profile with a problem: ${problem}`);
      return profiles.save(userId, tidyDetails(details));
    },
  };
}
