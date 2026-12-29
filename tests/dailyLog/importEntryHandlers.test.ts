import { expect, it, vi } from "vitest";
import type { Entry, EntryMap } from "@/models/dailyLog/Entry";
import { toEntryMap } from "@/rules/dailyLog/entries";

const service = vi.hoisted(() => ({ importEntries: vi.fn() }));
vi.mock("@/containers/dailyLog", () => ({ entryService: service }));

import { createEntryHandlers } from "@/handlers/dailyLog/entryHandlers";

const oldEntry: Entry = { day: "2026-12-01", status: "working", note: "เดิม" };
const newEntry: Entry = { day: "2026-12-01", status: "working", note: "ใหม่" };
const added: Entry = { day: "2026-12-02", status: "leave", note: "ลา" };

it("writes imported rows through the service and merges them into the open log", async () => {
  service.importEntries.mockResolvedValueOnce({ imported: [newEntry, added], skipped: 0 });
  let entries: EntryMap = toEntryMap([oldEntry]);
  let changes = 0;
  const handlers = createEntryHandlers({
    ownerId: "owner",
    updateEntries: (change) => {
      entries = change(entries);
    },
    onChange: () => {
      changes += 1;
    },
  });

  const result = await handlers.importEntries([newEntry, added], true);

  expect(service.importEntries).toHaveBeenCalledWith("owner", [newEntry, added], true);
  expect(result).toEqual({ imported: [newEntry, added], skipped: 0 });
  expect(entries.get(newEntry.day)).toEqual(newEntry);
  expect(entries.get(added.day)).toEqual(added);
  expect(changes).toBe(2);
});
