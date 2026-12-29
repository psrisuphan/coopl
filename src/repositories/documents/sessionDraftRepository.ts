import type { Draft } from "@/models/documents/Draft";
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

// null means absent. An inaccessible store must not look like a deletion.
function readDevice(id: PdfFormId, ownerId?: string) {
  try {
    return decode(localStorage.getItem(key(id, ownerId)));
  } catch {
    return undefined;
  }
}

function decode(raw: string | null): Draft | null {
  if (!raw) return null;
  const { values, ink } = JSON.parse(raw);
  if (values && typeof values === "object" && !Array.isArray(values)
    && Object.values(values).every(value => typeof value === "string") && isInkName(ink)) {
    return { values, ink };
  }
  return null;
}

/** A tab draft moves to device storage only on explicit opt-in. */
export const sessionDraftRepository: DraftRepository = {
  key,
  readDevice,
  load(id, ownerId) {
    // Keep an independent tab draft when another tab opts into sharing.
    try {
      const tab = decode(sessionStorage.getItem(key(id, ownerId))
        ?? sessionStorage.getItem(previousKey(id, ownerId)));
      if (tab) return { ...tab, persistent: false };
    } catch {
      // A blocked or damaged tab store must not prevent opening a form.
    }
    const device = readDevice(id, ownerId);
    return device ? { ...device, persistent: true } : {};
  },

  save(id, { values, ink }, ownerId, persistent = false, move = false) {
    const name = key(id, ownerId);
    try {
      // A queued edit may run before the other tab's storage event.
      // Only an explicit opt-in may create a persistent draft.
      const needsExistingDraft = persistent ? !move : move;
      if (needsExistingDraft && localStorage.getItem(name) === null) return "removed";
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

  remove(id, ownerId, persistent = true) {
    const name = key(id, ownerId);
    const local = !persistent || discard(name, true);
    const tab = discard(name, false);
    return discard(previousKey(id, ownerId), false) && tab && local;
  },
};
