import { requireSupabase, supabase } from "@/shared/lib/supabase";

export function isSignInAvailable(): boolean {
  return supabase !== null;
}

/** Call `onChange` with the signed-in user's id, or null, now and on every change. */
export function watchUserId(onChange: (userId: string | null) => void): () => void {
  const { data } = requireSupabase().auth.onAuthStateChange((_event, session) => {
    onChange(session?.user.id ?? null);
  });
  return () => data.subscription.unsubscribe();
}

const CANCELLED = "access_denied";

/**
 * A sign-in that did not work comes back as "?error=…#error=…". Remove that
 * before the router reads the address, or it shows "page not found". Returns
 * whether something went wrong; cancelling at Google does not count.
 */
export function takeSignInFailure(): boolean {
  const { pathname, search } = window.location;
  const params = new URLSearchParams(search);
  const error = params.get("error");
  if (!error) return false;

  window.history.replaceState(null, "", pathname);
  if (error === CANCELLED) return false;
  console.error("Sign-in failed:", error, params.get("error_description"));
  return true;
}

/** Leave for Google's sign-in page. Google sends the user back to this site. */
export async function signInWithGoogle(): Promise<void> {
  const { origin, pathname } = window.location;
  const { error } = await requireSupabase().auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: origin + pathname },
  });
  if (error) throw error;
}

/** Sign out this browser. The session here is removed even when offline. */
export async function signOut(): Promise<void> {
  const { error } = await requireSupabase().auth.signOut({ scope: "local" });
  if (error) console.warn("Signed out here, but the server was not told:", error);
}
