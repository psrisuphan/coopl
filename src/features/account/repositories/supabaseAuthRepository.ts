import type { AuthRepository } from "@/interfaces/account/AuthRepository";
import { requireSupabase, supabase } from "@/shared/lib/supabase";

export const supabaseAuthRepository: AuthRepository = {
  isAvailable: () => supabase !== null,

  watchUserId(onChange) {
    const { data } = requireSupabase().auth.onAuthStateChange((_event, session) => {
      onChange(session?.user.id ?? null);
    });
    return () => data.subscription.unsubscribe();
  },

  async signInWithGoogle() {
    const { origin, pathname } = window.location;
    const { error } = await requireSupabase().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: origin + pathname },
    });
    if (error) throw error;
  },

  async signOut() {
    // "local" signs out this browser only. The session is removed even when
    // the request fails.
    const { error } = await requireSupabase().auth.signOut({ scope: "local" });
    if (error) console.warn("Signed out here, but the server was not told:", error);
  },
};
