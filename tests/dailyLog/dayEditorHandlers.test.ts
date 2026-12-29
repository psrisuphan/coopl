import { describe, expect, it, vi } from "vitest";
import { createDayEditorHandlers } from "@/handlers/dailyLog/dayEditorHandlers";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { Entry } from "@/models/dailyLog/Entry";

const entry: Entry = { day: "2026-12-25", status: "working", note: "เขียนรายงาน" };

function setUp(save: DailyLog["save"]) {
  const log: DailyLog = { entries: new Map(), save, copyNote: vi.fn(), importEntries: vi.fn(), remove: vi.fn(async () => {}) };
  const setPhase = vi.fn();
  const onDone = vi.fn();
  return { log, setPhase, onDone, handlers: createDayEditorHandlers({ log, entry, setPhase, onDone }) };
}

describe("saving a day", () => {
  it("closes the editor with a message", async () => {
    const { handlers, onDone } = setUp(async () => {});

    await handlers.save();

    expect(onDone).toHaveBeenCalledWith("บันทึกแล้ว");
  });

  it("keeps the editor open when it fails, so nothing typed is lost", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { handlers, onDone, setPhase } = setUp(async () => {
      throw new Error("offline");
    });

    await handlers.save();

    expect(onDone).not.toHaveBeenCalled();
    expect(setPhase).toHaveBeenLastCalledWith("failed");
  });
});

it("asks before deleting", async () => {
  const { handlers, log, setPhase } = setUp(async () => {});

  handlers.askToDelete();
  expect(setPhase).toHaveBeenCalledWith("confirming-delete");
  expect(log.remove).not.toHaveBeenCalled();

  await handlers.confirmDelete();
  expect(log.remove).toHaveBeenCalledWith(entry.day);
});
