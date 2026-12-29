import type { SubmissionRepository } from "@/interfaces/documents/SubmissionRepository";
import type { Submission } from "@/models/documents/Submission";
import { submission } from "@/rules/documents/submissions";

interface Cache {
  load(id: string, ownerId: string): Submission;
  save(id: string, value: Submission, ownerId: string): boolean;
}

/** Serialize reads and writes for the same account, even across route changes. */
export function createSubmissionSync(remote: SubmissionRepository, cache: Cache) {
  const initialized = new Set<string>();
  const queues = new Map<string, Promise<unknown>>();
  function run<T>(owner: string, task: () => Promise<T>) {
    const next = (queues.get(owner) ?? Promise.resolve()).then(task, task);
    queues.set(owner, next);
    return next.finally(() => {
      if (queues.get(owner) === next) queues.delete(owner);
    });
  }

  return {
    refresh(owner: string, ids: string[]) {
      return run(owner, async () => {
        let rows = await remote.list(owner);
        const missing: Record<string, Submission> = {};
        for (const id of ids) {
          if (rows[id]) continue;
          const local = cache.load(id, owner);
          if (local.deadline || local.status !== "pending") missing[id] = local;
        }
        if (Object.keys(missing).length) {
          await remote.importMissing(owner, missing);
          rows = await remote.list(owner);
        }
        for (const id of ids) cache.save(id, rows[id] ?? submission(), owner);
        initialized.add(owner);
        return rows;
      });
    },

    update(owner: string, id: string, patch: Partial<Submission>) {
      return run(owner, async () => {
        // A first load can fail before importing the old local tracker.
        if (!initialized.has(owner)) {
          const local = cache.load(id, owner);
          if (local.deadline || local.status !== "pending") {
            await remote.importMissing(owner, { [id]: local });
          }
        }
        const saved = await remote.update(owner, id, patch);
        cache.save(id, saved, owner);
        return saved;
      });
    },
  };
}
