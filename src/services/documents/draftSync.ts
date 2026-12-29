import type { CloudDraft, CloudDraftRepository } from "@/interfaces/documents/CloudDraftRepository";
import type { Draft } from "@/models/documents/Draft";
import type { PdfFormId } from "@/models/documents/FormId";

type Phase = "loading" | "ready" | "saving" | "failed" | "conflict";
interface Snapshot extends CloudDraft {
  phase: Phase;
}

/** One editor's write queue. Never advance a pending edit to a revision it hasn't seen. */
export function createDraftSync(repo: CloudDraftRepository, user: string, id: PdfFormId) {
  let snapshot: Snapshot = { phase: "loading", revision: 0, draft: null };
  let pending: Draft | null | undefined;
  let writing = false;
  let generation = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function publish(phase: Phase, remote: CloudDraft = snapshot) {
    snapshot = { ...remote, phase };
    listeners.forEach(notify => notify());
  }

  async function refresh() {
    if (writing || pending !== undefined || snapshot.phase === "conflict") return;
    const request = ++generation;
    try {
      const remote = await repo.read(user, id);
      if (request !== generation) return;
      if (remote.revision !== snapshot.revision || snapshot.phase !== "ready") {
        publish("ready", remote);
      }
    } catch {
      if (request === generation) publish("failed");
    }
  }

  async function flush() {
    clearTimeout(timer);
    if (writing || pending === undefined || snapshot.phase === "conflict") return;
    writing = true;
    publish("saving");
    try {
      while (pending !== undefined) {
        const draft: Draft | null = pending;
        const revision = snapshot.revision;
        if (!await repo.write(user, id, revision, draft)) {
          const remote = await repo.read(user, id);
          // A previous request may have committed before the connection failed.
          if (remote.draft === null && pending === null) {
            pending = undefined;
            publish("ready", remote);
          } else {
            pending = undefined;
            publish("conflict", remote);
          }
          return;
        }
        if (pending === draft) pending = undefined;
        publish(pending === undefined ? "ready" : "saving", { draft, revision: revision + 1 });
      }
    } catch {
      publish("failed");
    } finally {
      writing = false;
    }
  }

  return {
    subscribe(notify: () => void) {
      listeners.add(notify);
      return () => { listeners.delete(notify); };
    },
    snapshot: () => snapshot,
    refresh,
    flush,
    enqueue(draft: Draft | null, immediate = false) {
      generation++;
      pending = draft;
      clearTimeout(timer);
      publish("saving");
      if (immediate) void flush();
      else timer = setTimeout(flush, 600);
    },
    retry: () => pending === undefined ? refresh() : flush(),
    accept: () => publish("ready"),
  };
}
