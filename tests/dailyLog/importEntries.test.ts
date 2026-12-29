import { expect, it, vi } from "vitest";
import type { EntryRepository } from "@/interfaces/dailyLog/EntryRepository";
import type { Entry } from "@/models/dailyLog/Entry";
import { createEntryService } from "@/services/dailyLog/entryService";

const working: Entry = {
  day: "2026-12-01",
  status: "working",
  note: " งาน ",
  startTime: "22:00",
  endTime: "06:00",
  issues: " ปัญหา ",
};
const leave: Entry = {
  day: "2026-12-02",
  status: "leave",
  note: " ลา ",
  startTime: "08:00",
  endTime: "17:00",
};

function setUp(overrides: Partial<EntryRepository> = {}) {
  const repository: EntryRepository = {
    list: vi.fn(),
    save: vi.fn(),
    saveMany: vi.fn(async () => {}),
    insertMissing: vi.fn(),
    insertEntries: vi.fn(async (_owner: string, entries: Entry[]) => entries),
    remove: vi.fn(),
    ...overrides,
  };
  return { repository, service: createEntryService(repository) };
}

it("imports new entries with insert-only semantics and clears non-working hours", async () => {
  const { repository, service } = setUp({
    insertEntries: vi.fn(async (_owner: string, entries: Entry[]) => [entries[0]!]),
  });
  const result = await service.importEntries("owner", [working, leave], false);
  expect(repository.insertEntries).toHaveBeenCalledWith("owner", [
    { ...working, note: "งาน", issues: "ปัญหา" },
    { ...leave, note: "ลา", startTime: undefined, endTime: undefined },
  ]);
  expect(result).toEqual({
    imported: [{ ...working, note: "งาน", issues: "ปัญหา" }],
    skipped: 1,
  });
});

it("replaces existing dates when overwrite is enabled", async () => {
  const { repository, service } = setUp();
  const result = await service.importEntries("owner", [working, leave], true);
  expect(repository.saveMany).toHaveBeenCalledWith("owner", [
    { ...working, note: "งาน", issues: "ปัญหา" },
    { ...leave, note: "ลา", startTime: undefined, endTime: undefined },
  ]);
  expect(repository.insertEntries).not.toHaveBeenCalled();
  expect(result.imported).toHaveLength(2);
  expect(result.skipped).toBe(0);
});

it("does not call the database for an empty import", async () => {
  const { repository, service } = setUp();
  expect(await service.importEntries("owner", [], false)).toEqual({ imported: [], skipped: 0 });
  expect(await service.importEntries("owner", [], true)).toEqual({ imported: [], skipped: 0 });
  expect(repository.insertEntries).not.toHaveBeenCalled();
  expect(repository.saveMany).not.toHaveBeenCalled();
});
