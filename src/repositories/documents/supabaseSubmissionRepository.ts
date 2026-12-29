import type { SubmissionRepository } from "@/interfaces/documents/SubmissionRepository";
import { submission } from "@/rules/documents/submissions";
import { requireSupabase } from "@/shared/lib/supabase";

const TABLE = "document_submission";
const COLUMNS = "document_id,status,deadline";
const onConflict = "auth_user_id,document_id";
type Row = { document_id: string; status: string; deadline: string | null };

export const supabaseSubmissionRepository: SubmissionRepository = {
  async list(ownerId) {
    const { data, error } = await requireSupabase().from(TABLE)
      .select(COLUMNS).eq("auth_user_id", ownerId).overrideTypes<Row[], { merge: false }>();
    if (error) throw error;
    return Object.fromEntries(data.map(row => [row.document_id, submission(row.status, row.deadline ?? "")]));
  },

  async importMissing(ownerId, rows) {
    const { error } = await requireSupabase().from(TABLE).upsert(
      Object.entries(rows).map(([document_id, { status, deadline }]) => ({
        auth_user_id: ownerId, document_id, status, deadline: deadline || null,
      })),
      { onConflict, ignoreDuplicates: true },
    );
    if (error) throw error;
  },

  async update(ownerId, id, patch) {
    // Only send edited columns. A deadline edit must never overwrite a newer status.
    const { data, error } = await requireSupabase().from(TABLE).upsert({
      auth_user_id: ownerId, document_id: id,
      ...(patch.status !== undefined && { status: patch.status }),
      ...(patch.deadline !== undefined && { deadline: patch.deadline || null }),
    }, { onConflict }).select(COLUMNS).single<Row>();
    if (error) throw error;
    return submission(data.status, data.deadline ?? "");
  },
};
