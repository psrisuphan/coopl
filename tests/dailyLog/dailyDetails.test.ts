import { expect, it, vi } from "vitest";
import type { Entry } from "@/models/dailyLog/Entry";
import { dailyHours } from "@/rules/dailyLog/entries";
import { createEntryService } from "@/services/dailyLog/entryService";

const day: Entry = { day: "2027-01-08", status: "working", note: "งาน" };
const shift = { ...day, startTime: "22:00", endTime: "06:00", issues: " ปัญหา\nแก้ไข " };

it("preserves overnight shifts and trims only the outside of notes and issues", async () => {
  const save = vi.fn();
  const service = createEntryService({ list: vi.fn(), insertMissing: vi.fn(), insertEntries: vi.fn(), saveMany: vi.fn(), save, remove: vi.fn() });
  const stored = await service.saveEntry("owner", { ...shift, note: " งาน " });
  expect(stored).toEqual({ ...shift, issues: "ปัญหา\nแก้ไข" });
  expect(save).toHaveBeenCalledWith("owner", stored);
  expect(dailyHours(stored)).toBe("22:00-06:00");
});

it("clears overrides and keeps partially recorded times distinct from a default shift", async () => {
  const service = createEntryService({ list: vi.fn(), insertMissing: vi.fn(), insertEntries: vi.fn(), saveMany: vi.fn(), save: vi.fn(), remove: vi.fn() });
  const cleared = await service.saveEntry("owner", { ...day, startTime: "", endTime: "", issues: " " });
  expect(dailyHours(cleared)).toBeUndefined();
  expect(cleared.issues).toBeUndefined();
  expect(dailyHours({ ...day, startTime: "00:00" })).toBe("เข้า 00:00");
  expect(dailyHours({ ...day, endTime: "18:30" })).toBe("ออก 18:30");
});

it.each(["leave", "public_holiday"] as const)("clears stale hours on %s", async (status) => {
  const service = createEntryService({ list: vi.fn(), insertMissing: vi.fn(), insertEntries: vi.fn(), saveMany: vi.fn(), save: vi.fn(), remove: vi.fn() });
  const entry = await service.saveEntry("owner", { ...shift, status });
  expect(entry.startTime).toBeUndefined();
  expect(entry.endTime).toBeUndefined();
  expect(entry.issues).toBe("ปัญหา\nแก้ไข");
  expect(dailyHours(entry)).toBeUndefined();
});
