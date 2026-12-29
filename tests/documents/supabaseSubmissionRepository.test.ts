import { expect, it, vi } from "vitest";
import { supabaseSubmissionRepository as repo } from "@/repositories/documents/supabaseSubmissionRepository";
import { submission } from "@/rules/documents/submissions";

const request = vi.hoisted(() => vi.fn<typeof fetch>());
vi.mock("@/shared/lib/supabase", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const client = createClient("https://example.invalid", "publishable-test", {
    global: { fetch: request }, auth: { persistSession: false, autoRefreshToken: false },
  });
  return { requireSupabase: () => client };
});

it("sends only tracker metadata, preserves omitted fields and clears dates explicitly", async () => {
  const row = { document_id: "pt05", status: "signature", deadline: null };
  request.mockResolvedValueOnce(Response.json([row]))
    .mockResolvedValueOnce(new Response(null, { status: 201 }))
    .mockResolvedValueOnce(Response.json(row))
    .mockResolvedValueOnce(Response.json(row));
  expect(await repo.list("a")).toEqual({ pt05: submission("signature") });
  await repo.importMissing("a", { pt05: submission("editing") });
  await repo.update("a", "pt05", { status: "signature" });
  await repo.update("a", "pt05", { deadline: "" });
  const calls = request.mock.calls.map(([url, options]) => ({
    url: new URL(String(url)), headers: new Headers(options?.headers),
    body: options?.body && JSON.parse(String(options.body)),
  }));
  expect(calls[0]!.url.searchParams.get("auth_user_id")).toBe("eq.a");
  expect(calls[1]!.headers.get("prefer")).toContain("resolution=ignore-duplicates");
  expect(calls[1]!.body).toEqual([{ auth_user_id: "a", ...row, status: "editing" }]);
  expect(calls[2]!.body).toEqual({ auth_user_id: "a", document_id: "pt05", status: "signature" });
  expect(calls[3]!.body).toEqual({ auth_user_id: "a", document_id: "pt05", deadline: null });
});
