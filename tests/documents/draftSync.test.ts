import { expect, it, vi } from "vitest";
import type { CloudDraft, CloudDraftRepository } from "@/interfaces/documents/CloudDraftRepository";
import { createDraftSync } from "@/services/documents/draftSync";

const first = { ink: "blue", values: { task: "one" } } as const;
const last = { ink: "black", values: { task: "two" } } as const;
const initial = { draft: null, revision: 0 };

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>(done => { resolve = done; });
  return { promise, resolve };
}

function setup() {
  const read = vi.fn<CloudDraftRepository["read"]>().mockResolvedValue(initial);
  const write = vi.fn<CloudDraftRepository["write"]>().mockResolvedValue(true);
  const sync = createDraftSync({ read, write }, "user", "pt05");
  return { sync, read, write };
}

it("reads without uploading a local draft and coalesces rapid edits", async () => {
  const { sync, write } = setup();
  await sync.refresh();
  expect(write).not.toHaveBeenCalled();
  sync.enqueue(first);
  sync.enqueue(last);
  await sync.flush();
  expect(write.mock.calls).toEqual([["user", "pt05", 0, last]]);
  expect(sync.snapshot()).toEqual({ phase: "ready", revision: 1, draft: last });
});

it("serializes a deletion behind an in-flight save and drops superseded edits", async () => {
  const { sync, write } = setup();
  const waiting = deferred<boolean>();
  write.mockReturnValueOnce(waiting.promise);
  await sync.refresh();
  sync.enqueue(first);
  const save = sync.flush();
  sync.enqueue(last);
  sync.enqueue(null, true);
  waiting.resolve(true);
  await save;
  expect(write.mock.calls).toEqual([["user", "pt05", 0, first], ["user", "pt05", 1, null]]);
  expect(sync.snapshot()).toEqual({ phase: "ready", revision: 2, draft: null });
});

it("ignores a delayed refresh after a local edit", async () => {
  const { sync, read } = setup();
  await sync.refresh();
  const waiting = deferred<CloudDraft>();
  read.mockReturnValueOnce(waiting.promise);
  const refresh = sync.refresh();
  sync.enqueue(first);
  await sync.flush();
  waiting.resolve(initial);
  await refresh;
  expect(sync.snapshot().draft).toEqual(first);
});

it("pauses for an explicit choice after another device deletes the draft", async () => {
  const { sync, read, write } = setup();
  read.mockResolvedValueOnce({ revision: 3, draft: first })
    .mockResolvedValueOnce({ revision: 4, draft: null });
  await sync.refresh();
  write.mockResolvedValueOnce(false);
  sync.enqueue(last);
  await sync.flush();
  await sync.refresh();
  expect(sync.snapshot()).toEqual({ phase: "conflict", revision: 4, draft: null });
  expect(write).toHaveBeenCalledTimes(1);
  sync.accept();
  expect(sync.snapshot().phase).toBe("ready");
});

it("retries a failed write without treating a newer draft as its own", async () => {
  const { sync, read, write } = setup();
  await sync.refresh();
  write.mockRejectedValueOnce(Error("offline")).mockResolvedValueOnce(false);
  read.mockResolvedValueOnce({ revision: 1, draft: last });
  sync.enqueue(first);
  await sync.flush();
  expect(sync.snapshot().phase).toBe("failed");
  await sync.retry();
  expect(write.mock.calls[1]).toEqual(["user", "pt05", 0, first]);
  expect(sync.snapshot()).toEqual({ phase: "conflict", revision: 1, draft: last });
});
