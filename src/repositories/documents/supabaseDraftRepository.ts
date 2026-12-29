import type { CloudDraft, CloudDraftRepository } from "@/interfaces/documents/CloudDraftRepository";
import { requireSupabase } from "@/shared/lib/supabase";

const TABLE = "document_draft";

export const supabaseDraftRepository: CloudDraftRepository = {
  async read(user, id) {
    const { data, error } = await requireSupabase().from(TABLE)
      .select("revision,draft").eq("auth_user_id", user).eq("document_id", id)
      .maybeSingle<CloudDraft>();
    if (error) throw error;
    return data ?? { revision: 0, draft: null };
  },

  async write(user, id, expected, draft) {
    const table = requireSupabase().from(TABLE);
    const request = expected === 0
      ? table.insert({ auth_user_id: user, document_id: id, draft })
      : table.update({ draft, revision: expected + 1 })
        .eq("auth_user_id", user).eq("document_id", id).eq("revision", expected);
    const { data, error } = await request.select("revision").maybeSingle();
    if (expected === 0 && error?.code === "23505") return false;
    if (error) throw error;
    return data !== null;
  },
};
