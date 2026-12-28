import { submission, type Submission } from "@/rules/documents/submissions";

function key(id: string, ownerId?: string) {
  return `coopl:submission:v1:${ownerId ?? "guest"}:${id}`;
}

export const submissionRepository = {
  load(id: string, ownerId?: string) {
    try {
      const data = JSON.parse(localStorage.getItem(key(id, ownerId)) ?? "{}");
      return submission(data.status, data.deadline);
    } catch {
      return submission();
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
