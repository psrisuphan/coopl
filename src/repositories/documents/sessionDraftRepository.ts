import type { DraftRepository } from "@/interfaces/documents/DraftRepository";
import type { FormId } from "@/models/documents/FormId";

function storageKey(id: FormId, ownerId?: string): string {
  return `coopl:draft:${ownerId ?? "guest"}:${id}`;
}

/**
 * Keeps drafts in this browser tab only. They are a convenience: if storage is
 * blocked or full, the form still works.
 */
export const sessionDraftRepository: DraftRepository = {
  load(id, ownerId) {
    try {
      return JSON.parse(sessionStorage.getItem(storageKey(id, ownerId)) ?? "{}");
    } catch {
      return {};
    }
  },

  save(id, draft, ownerId) {
    try {
      sessionStorage.setItem(storageKey(id, ownerId), JSON.stringify(draft));
    } catch {
      // See the note above.
    }
  },
};
