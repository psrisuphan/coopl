import type { DraftRepository } from "@/interfaces/documents/DraftRepository";
import type { PdfFormId } from "@/models/documents/FormId";
import { isInkName } from "@/rules/documents/inks";

function key(id: PdfFormId, ownerId?: string) {
  return `coopl:draft:v1:${ownerId ?? "guest"}:${id}`;
}

// Previous releases scoped tab drafts by account but had no version segment.
// Never read the older unowned coopl:draft:<form> keys.
function previousKey(id: PdfFormId, ownerId?: string) {
  return `coopl:draft:${ownerId ?? "guest"}:${id}`;
}

function storage(persistent: boolean) {
  return persistent ? localStorage : sessionStorage;
}

function discard(name: string, persistent: boolean) {
  try {
    storage(persistent).removeItem(name);
    return true;
  } catch {
    return false;
  }
}

/** A tab draft moves to device storage only on explicit opt-in. */
export const sessionDraftRepository: DraftRepository = {
  load(id, ownerId) {
    for (const persistent of [true, false]) {
      try {
        const raw = storage(persistent).getItem(key(id, ownerId))
          ?? (persistent ? null : sessionStorage.getItem(previousKey(id, ownerId)));
        if (!raw) continue;
        const { values, ink } = JSON.parse(raw);
        if (values && typeof values === "object" && !Array.isArray(values)
          && Object.values(values).every(value => typeof value === "string") && isInkName(ink)) {
          return { values, ink, persistent };
        }
      } catch {
        // A blocked or damaged store must not prevent opening the other one.
      }
    }
    return {};
  },

  save(id, { values, ink }, ownerId, persistent = false, move = false) {
    const name = key(id, ownerId);
    try {
      storage(persistent).setItem(name, JSON.stringify({ values, ink }));
      if (move && !discard(name, !persistent)) {
        discard(name, persistent);
        return false;
      }
      discard(previousKey(id, ownerId), false);
      return true;
    } catch {
      return false;
    }
  },

  remove(id, ownerId) {
    const name = key(id, ownerId);
    const local = discard(name, true);
    const tab = discard(name, false);
    return discard(previousKey(id, ownerId), false) && tab && local;
  },
};
