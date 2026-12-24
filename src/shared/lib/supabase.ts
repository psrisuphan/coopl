import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Both values are public: what a visitor may read or change is decided by the
 * database's own rules. Never put a secret key or database password here.
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

/** The database client, or null when this build has no database to talk to. */
export const supabase: SupabaseClient | null =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          // Returns "?code=" after signing in. The other flow returns a token
          // in the "#" part of the address, which our router uses.
          flowType: "pkce",
        },
      })
    : null;

/** For code that only runs once an account exists. */
export function requireSupabase(): SupabaseClient {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
}
