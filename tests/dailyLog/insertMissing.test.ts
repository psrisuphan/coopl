import { expect, it, vi } from "vitest";
import { entryService } from "@/containers/dailyLog";

const request = vi.hoisted(() => vi.fn<typeof fetch>());
vi.mock("@/shared/lib/supabase", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient("https://example.invalid", "publishable-test", {
    global: { fetch: request }, auth: { persistSession: false, autoRefreshToken: false },
  });
  return { requireSupabase: () => client };
});

const days = ["2026-12-29", "2026-12-30"];
const first = { day: days[0], status: "working", note: "test" };
const other = { day: days[1], status: "leave", note: "existing" };

it("ignores empty requests and skips duplicate dates in one insert-only request", async () => {
  request.mockClear();
  await entryService.copyNote("owner", days, " ");
  await entryService.copyNote("owner", [], "test");
  request.mockResolvedValueOnce(Response.json([first, { ...first, day: days[1] }]));
  const result = await entryService.copyNote("owner", [...days, days[0]!], " test ");
  expect(result.count).toBe(2);
  expect(request).toHaveBeenCalledTimes(1);
  const [url, options] = request.mock.calls[0]!;
  expect(new URL(String(url)).searchParams.get("on_conflict")).toBe("user_id,entry_date");
  expect(new Headers(options?.headers).get("prefer")).toContain("resolution=ignore-duplicates");
  expect(JSON.parse(String(options?.body))).toEqual(days.map((entry_date) => ({
    user_id: "owner", entry_date, status: "working", note: "test",
  })));
});

it("reports only new rows and refreshes another device's entry after a conflict", async () => {
  request.mockResolvedValueOnce(Response.json([first]))
    .mockResolvedValueOnce(Response.json([first, other]));
  const result = await entryService.copyNote("owner", days, "test");
  expect(result.count).toBe(1);
  expect(result.latest?.get(days[1]!)).toMatchObject(other);
  expect(new URL(String(request.mock.calls.at(-1)![0])).searchParams.get("user_id")).toBe("eq.owner");
});

it("passes insert errors back to the picker for retry", async () => {
  request.mockResolvedValueOnce(Response.json({ message: "denied" }, { status: 403 }));
  await expect(entryService.copyNote("owner", days, "test")).rejects.toMatchObject({ message: "denied" });
});

it("keeps the successful insert when a conflict refresh fails", async () => {
  const warning = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    request.mockResolvedValueOnce(Response.json([first]))
      .mockResolvedValueOnce(Response.json({ message: "denied" }, { status: 403 }));
    const result = await entryService.copyNote("owner", days, "test");
    expect(result).toMatchObject({ count: 1, inserted: [first] });
    expect(result.latest).toBeUndefined();
  } finally {
    warning.mockRestore();
  }
});
