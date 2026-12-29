import { submission, type Submission } from "@/rules/documents/submissions";

function key(id: string, ownerId?: string) {
  return `coopl:submission:v1:${ownerId ?? "guest"}:${id}`;
}

export const submissionRepository = {
  key,

  load(id: string, ownerId?: string) {
    try {
      const data = JSON.parse(localStorage.getItem(key(id, ownerId)) ?? "{}");
      return submission(data.status, data.deadline);
    } catch {
      return submission();
    }
  },

  /** Read inside the lock so concurrent edits to different fields compose. */
  async update(id: string, patch: Partial<Submission>, ownerId?: string) {
    const apply = () => {
      const next = { ...this.load(id, ownerId), ...patch };
      return this.save(id, next, ownerId) ? next : undefined;
    };
    if (!globalThis.navigator?.locks) return apply();
    try {
      return await navigator.locks.request(key(id, ownerId), apply);
    } catch {
      return undefined;
    }
  },

  save(id: string, { status, deadline }: Submission, ownerId?: string) {
    try {
      const name = key(id, ownerId);
      if (status === "pending" && !deadline) localStorage.removeItem(name);
      else localStorage.setItem(name, JSON.stringify({ status, deadline }));
      return true;
    } catch {
      return false;
    }
  },
};
