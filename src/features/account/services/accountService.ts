import {
  findProfileProblem,
  tidyDetails,
  type Profile,
  type ProfileDetails,
} from "../domain/profile";
import { ensureProfile, loadProfile, saveProfile } from "../repositories/profileRepository";

/** Prepare the account after signing in, and return its profile. */
export async function openAccount(userId: string): Promise<Profile> {
  await ensureProfile();
  return loadProfile(userId);
}

export async function updateProfile(
  userId: string,
  details: ProfileDetails,
): Promise<Profile> {
  const problem = findProfileProblem(details);
  if (problem) throw new Error(`Refusing to save a profile with a problem: ${problem}`);
  return saveProfile(userId, tidyDetails(details));
}
