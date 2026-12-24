import { requireSupabase } from "@/shared/lib/supabase";
import type { Day } from "@/shared/lib/days";
import type { Entry } from "../domain/entry";

const TABLE = "day_entry";
const COLUMNS = "day:entry_date,status,note";
/** The most rows the server returns at once. */
const PAGE_SIZE = 1000;

/** Every entry of one user. `userId` is the id of their profile. */
export async function listEntries(userId: string): Promise<Entry[]> {
  const entries: Entry[] = [];
  for (;;) {
    const { data, error } = await requireSupabase()
      .from(TABLE)
      .select(COLUMNS)
      .eq("user_id", userId)
      .order("entry_date")
      .range(entries.length, entries.length + PAGE_SIZE - 1)
      .overrideTypes<Entry[], { merge: false }>();
    if (error) throw error;
    entries.push(...data);
    if (data.length < PAGE_SIZE) return entries;
  }
}

/** Add the entry, or replace the one already on that day. */
export async function saveEntry(userId: string, { day, status, note }: Entry): Promise<void> {
  const { error } = await requireSupabase()
    .from(TABLE)
    .upsert(
      { user_id: userId, entry_date: day, status, note },
      { onConflict: "user_id,entry_date" },
    );
  if (error) throw error;
}

export async function deleteEntry(userId: string, day: Day): Promise<void> {
  const { error } = await requireSupabase()
    .from(TABLE)
    .delete()
    .eq("user_id", userId)
    .eq("entry_date", day);
  if (error) throw error;
}
