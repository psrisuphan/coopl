/** Signing in and out. */
export interface AuthRepository {
  isAvailable(): boolean;
  /**
   * Calls `onChange` with the signed-in user's id, or null, now and on every
   * change. Returns a function that stops watching.
   */
  watchUserId(onChange: (userId: string | null) => void): () => void;
  /** Leaves for Google's sign-in page, which sends the user back here. */
  signInWithGoogle(): Promise<void>;
  /** Signs out this browser. Works even when offline. */
  signOut(): Promise<void>;
}
