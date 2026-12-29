import { expect, it, vi } from "vitest";
import type { Entry } from "@/models/dailyLog/Entry";

const request = vi.hoisted(() => vi.fn<typeof fetch>());
vi.mock("@/shared/lib/supabase", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient("https://example.invalid", "publishable-test", {
    global: { fetch: request }, auth: { persistSession: false, autoRefreshToken: false },
  });
  return { requireSupabase: () => client };
});

import { entryService } from "@/containers/dailyLog";

const entry: Entry = {
  day: "2026-12-01",
  status: "working",
  note: "งาน",
  startTime: "08:30",
  endTime: "17:30",
  issues: "ปัญหา",
};

it("imports with insert-only upsert and returns only the inserted rows", async () => {
  request.mockClear();
  request.mockResolvedValueOnce(Response.json([{
    day: entry.day, status: entry.status, note: entry.note,
    start_time: "08:30:00", end_time: "17:30:00", issues: entry.issues,
  }]));
  const result = await entryService.importEntries("owner", [entry], false);
  expect(result).toEqual({ imported: [entry], skipped: 0 });
  expect(request).toHaveBeenCalledTimes(1);
  const [url, options] = request.mock.calls[0]!;
  expect(new URL(String(url)).searchParams.get("on_conflict")).toBe("user_id,entry_date");
  expect(new Headers(options?.headers).get("prefer")).toContain("resolution=ignore-duplicates");
  expect(JSON.parse(String(options?.body))).toEqual([{
    user_id: "owner", entry_date: entry.day, status: entry.status, note: entry.note,
    start_time: "08:30", end_time: "17:30", issues: "ปัญหา",
  }]);
});

it("imports with replace upsert when overwrite is enabled", async () => {
  request.mockClear();
  request.mockResolvedValueOnce(new Response(null, { status: 201 }));
  const result = await entryService.importEntries("owner", [entry], true);
  expect(result).toEqual({ imported: [entry], skipped: 0 });
  expect(request).toHaveBeenCalledTimes(1);
  const [url, options] = request.mock.calls[0]!;
  expect(new URL(String(url)).searchParams.get("on_conflict")).toBe("user_id,entry_date");
  expect(new Headers(options?.headers).get("prefer") ?? "").not.toContain("resolution=ignore-duplicates");
  expect(JSON.parse(String(options?.body))).toHaveLength(1);
});

it("reports a failed insert instead of pretending it was skipped", async () => {
  request.mockResolvedValueOnce(Response.json({ message: "denied" }, { status: 403 }));
  await expect(entryService.importEntries("owner", [entry], false)).rejects.toMatchObject({ message: "denied" });
});
