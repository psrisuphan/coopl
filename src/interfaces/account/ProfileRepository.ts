import type { Profile, ProfileDetails } from "@/models/account/Profile";

/** Where profiles are kept. `userId` is the id from signing in. */
export interface ProfileRepository {
  /** Creates the user's row, or links the one they had in the original app. */
  ensure(): Promise<void>;
  load(userId: string): Promise<Profile>;
  save(userId: string, details: Partial<ProfileDetails>): Promise<Profile>;
}
