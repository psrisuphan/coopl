import type { InkName } from "../domain/inks";
import type { FormId, FormValues } from "../domain/types";

/**
 * Keeps unfinished forms in this browser tab only, so a refresh does not lose
 * them. Drafts are a convenience: if storage is blocked, the form still works.
 */
export interface Draft {
  values: FormValues;
  ink: InkName;
}

function storageKey(id: FormId): string {
  return `coopl:draft:${id}`;
}

export function loadDraft(id: FormId): Partial<Draft> {
  try {
    return JSON.parse(sessionStorage.getItem(storageKey(id)) ?? "{}");
  } catch {
    return {};
  }
}

export function saveDraft(id: FormId, draft: Draft): void {
  try {
    sessionStorage.setItem(storageKey(id), JSON.stringify(draft));
  } catch {
    // Storage is blocked or full; see the note on Draft.
  }
}
