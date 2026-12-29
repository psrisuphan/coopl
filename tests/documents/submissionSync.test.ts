import { expect, it, vi } from "vitest";
import type { SubmissionRepository } from "@/interfaces/documents/SubmissionRepository";
import type { Submission } from "@/models/documents/Submission";
import { submission } from "@/rules/documents/submissions";
import { createSubmissionSync } from "@/services/documents/submissionSync";

function setup() {
  const database = new Map<string, Record<string, Submission>>();
  const remote: SubmissionRepository = {
    async list(owner) { return { ...database.get(owner) }; },
    async importMissing(owner, rows) {
      database.set(owner, { ...rows, ...database.get(owner) });
    },
    async update(owner, id, patch) {
      const rows = database.get(owner) ?? {};
      const saved = { ...(rows[id] ?? submission()), ...patch };
      database.set(owner, { ...rows, [id]: saved });
      return saved;
    },
  };
  function device() {
    const local = new Map<string, Submission>();
    const cache = {
      load: (id: string, owner?: string) => local.get(owner + id) ?? submission(),
      save(id: string, value: Submission, owner?: string) {
        local.set(owner + id, value);
        return true;
      },
    };
    return { cache, ...createSubmissionSync(remote, cache) };
  }
  return { device, remote };
}

it("imports only the signed-in owner's missing rows and preserves resets on older devices", async () => {
  const { device } = setup();
  const laptop = device();
  const phone = device();
  const due = submission("signature", "2027-01-05");
  laptop.cache.save("pt04", due, "a");
  laptop.cache.save("pt02", due);
  laptop.cache.save("pt05", due, "b");
  const ids = ["pt02", "pt04", "pt05"];
  expect(await laptop.refresh("a", ids)).toEqual({ pt04: due });
  expect(await phone.refresh("a", ids)).toEqual({ pt04: due });
  expect(await phone.refresh("b", ids)).toEqual({});
  await phone.update("a", "pt04", submission());
  expect(await laptop.refresh("a", ids)).toEqual({ pt04: submission() });
  expect(laptop.cache.load("pt04", "a")).toEqual(submission());
  expect(laptop.cache.load("pt02")).toEqual(due);
});

it("merges edits from two devices, even when one has stale local data", async () => {
  const { device } = setup();
  const first = device();
  const second = device();
  await first.update("a", "pt06", { status: "submitted" });
  await second.update("a", "pt06", { deadline: "2027-01-02" });
  const latest = await first.refresh("a", ["pt06"]);
  expect(latest.pt06).toEqual(submission("submitted", "2027-01-02"));
  await first.update("a", "pt06", { deadline: "" });
  expect((await second.refresh("a", ["pt06"])).pt06).toEqual(submission("submitted"));
});

it("keeps cached data on failure and orders retries before a subsequent page load", async () => {
  const { remote, device } = setup();
  const client = device();
  const before = submission("editing");
  client.cache.save("pt01", before, "a");
  vi.spyOn(remote, "list").mockRejectedValueOnce(new Error("offline"));
  await expect(client.refresh("a", ["pt01"])).rejects.toThrow("offline");
  expect(client.cache.load("pt01", "a")).toEqual(before);
  await client.refresh("a", ["pt01"]);
  vi.spyOn(remote, "update").mockRejectedValueOnce(new Error("offline"));
  await expect(client.update("a", "pt01", { status: "submitted" })).rejects.toThrow("offline");
  expect(client.cache.load("pt01", "a")).toEqual(before);
  const retry = client.update("a", "pt01", { status: "submitted" });
  const reloaded = client.refresh("a", ["pt01"]);
  await retry;
  expect((await reloaded).pt01).toEqual(submission("submitted"));
});

it("preserves a local deadline when the first read fails and the student edits status", async () => {
  const { device, remote } = setup();
  const client = device();
  client.cache.save("pt03", submission("editing", "2027-01-01"), "a");
  vi.spyOn(remote, "list").mockRejectedValueOnce(new Error("offline"));
  await expect(client.refresh("a", ["pt03"])).rejects.toThrow("offline");
  expect(await client.update("a", "pt03", { status: "signature" }))
    .toEqual(submission("signature", "2027-01-01"));
});
