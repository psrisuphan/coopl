import { expect, it, vi } from "vitest";
import { supabaseDraftRepository as repo } from "@/repositories/documents/supabaseDraftRepository";

const request = vi.hoisted(() => vi.fn<typeof fetch>());
vi.mock("@/shared/lib/supabase", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient("https://example.invalid", "publishable-test", {
    global: { fetch: request }, auth: { persistSession: false, autoRefreshToken: false },
  });
  return { requireSupabase: () => client };
});

const draft = { ink: "black", values: { "2026-12-28:description": "งาน" } } as const;

it("scopes reads and compare-and-set writes by Auth ID and document", async () => {
  request.mockClear();
  request.mockResolvedValueOnce(Response.json([{ revision: 2, draft }]))
    .mockResolvedValueOnce(Response.json({ revision: 3 }))
    .mockResolvedValueOnce(Response.json([]));
  expect(await repo.read("user", "pt02")).toEqual({ revision: 2, draft });
  expect(await repo.write("user", "pt02", 2, draft)).toBe(true);
  expect(await repo.write("user", "pt02", 2, null)).toBe(false);
  for (const [url, options] of request.mock.calls) {
    const query = new URL(String(url)).searchParams;
    expect(query.get("auth_user_id")).toBe("eq.user");
    expect(query.get("document_id")).toBe("eq.pt02");
    if (options?.method === "PATCH") expect(query.get("revision")).toBe("eq.2");
  }
  expect(JSON.parse(String(request.mock.calls[2]![1]?.body))).toEqual({ revision: 3, draft: null });
});

it("never upserts over a competing first upload and propagates other errors", async () => {
  request.mockClear();
  request.mockResolvedValueOnce(Response.json({ code: "23505" }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ code: "42501" }, { status: 403 }));
  expect(await repo.write("user", "pt04", 0, draft)).toBe(false);
  const options = request.mock.calls[0]![1];
  expect(JSON.parse(String(options?.body))).toEqual({
    auth_user_id: "user", document_id: "pt04", draft,
  });
  expect(new Headers(options?.headers).get("prefer")).not.toContain("merge-duplicates");
  await expect(repo.write("user", "pt04", 0, draft)).rejects.toMatchObject({ code: "42501" });
});
