import type { EntryRepository } from "@/interfaces/dailyLog/EntryRepository";
import type { Entry } from "@/models/dailyLog/Entry";
import { requireSupabase } from "@/shared/lib/supabase";

const TABLE = "day_entry";
const COLUMNS = "day:entry_date,status,note,start_time,end_time,issues";

type Row = Pick<Entry, "day" | "status" | "note"> & {
  start_time: string | null;
  end_time: string | null;
  issues: string | null;
};

/** PostgreSQL returns local times with seconds. The daily editor uses minutes. */
function toEntry({ day, status, note, start_time, end_time, issues }: Row): Entry {
  return {
    day, status, note,
    startTime: start_time?.slice(0, 5),
    endTime: end_time?.slice(0, 5),
    issues: issues ?? undefined,
  };
}

/** The most rows the server returns at once. */
const PAGE_SIZE = 1000;

function toRow(ownerId: string, { day, status, note, startTime, endTime, issues }: Entry) {
  return {
    user_id: ownerId, entry_date: day, status, note,
    start_time: startTime ?? null, end_time: endTime ?? null, issues: issues ?? null,
  };
}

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
        .overrideTypes<Row[], { merge: false }>();
      if (error) throw error;
      entries.push(...data.map(toEntry));
      if (data.length < PAGE_SIZE) return entries;
    }
  },

  async save(ownerId, entry) {
    const { error } = await requireSupabase()
      .from(TABLE)
      .upsert(toRow(ownerId, entry), { onConflict: "user_id,entry_date" });
    if (error) throw error;
  },

  async saveMany(ownerId, entries) {
    if (!entries.length) return;
    const { error } = await requireSupabase()
      .from(TABLE)
      .upsert(entries.map((entry) => toRow(ownerId, entry)), { onConflict: "user_id,entry_date" });
    if (error) throw error;
  },

  async insertEntries(ownerId, entries) {
    if (!entries.length) return [];
    const { data, error } = await requireSupabase()
      .from(TABLE)
      .upsert(entries.map((entry) => toRow(ownerId, entry)), {
        onConflict: "user_id,entry_date",
        ignoreDuplicates: true,
      })
      .select(COLUMNS)
      .overrideTypes<Row[], { merge: false }>();
    if (error) throw error;
    return data.map(toEntry);
  },

  async insertMissing(ownerId, days, note) {
    const { data, error } = await requireSupabase()
      .from(TABLE)
      .upsert(
        days.map((entry_date) => ({ user_id: ownerId, entry_date, status: "working", note })),
        { onConflict: "user_id,entry_date", ignoreDuplicates: true },
      )
      .select(COLUMNS)
      .overrideTypes<Row[], { merge: false }>();
    if (error) throw error;
    return data.map(toEntry);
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
