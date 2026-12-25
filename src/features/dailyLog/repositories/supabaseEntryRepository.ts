import type { EntryRepository } from "@/interfaces/dailyLog/EntryRepository";
import type { Entry } from "@/models/dailyLog/Entry";
import { requireSupabase } from "@/shared/lib/supabase";

const TABLE = "day_entry";
const COLUMNS = "day:entry_date,status,note";
/** The most rows the server returns at once. */
const PAGE_SIZE = 1000;

export const supabaseEntryRepository: EntryRepository = {
  async list(ownerId) {
    const entries: Entry[] = [];
    for (;;) {
      const { data, error } = await requireSupabase()
        .from(TABLE)
        .select(COLUMNS)
        .eq("user_id", ownerId)
        .order("entry_date")
        .range(entries.length, entries.length + PAGE_SIZE - 1)
        .overrideTypes<Entry[], { merge: false }>();
      if (error) throw error;
      entries.push(...data);
      if (data.length < PAGE_SIZE) return entries;
    }
  },

  async save(ownerId, { day, status, note }) {
    const { error } = await requireSupabase()
      .from(TABLE)
      .upsert(
        { user_id: ownerId, entry_date: day, status, note },
        { onConflict: "user_id,entry_date" },
      );
    if (error) throw error;
  },

  async remove(ownerId, day) {
    const { error } = await requireSupabase()
      .from(TABLE)
      .delete()
      .eq("user_id", ownerId)
      .eq("entry_date", day);
    if (error) throw error;
  },
};
