import type { DraftRepository } from "@/interfaces/documents/DraftRepository";
import type { FormId } from "@/models/documents/FormId";

function storageKey(id: FormId): string {
  return `coopl:draft:${id}`;
}

/**
 * Keeps drafts in this browser tab only. They are a convenience: if storage is
 * blocked or full, the form still works.
 */
export const sessionDraftRepository: DraftRepository = {
  load(id) {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey(id)) ?? "{}");
    } catch {
      return {};
    }
  },

  save(id, draft) {
    try {
      sessionStorage.setItem(storageKey(id), JSON.stringify(draft));
    } catch {
      // See the note above.
    }
  },
};
