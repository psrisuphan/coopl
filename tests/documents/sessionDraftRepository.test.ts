import { expect, it, vi } from "vitest";
import { sessionDraftRepository } from "@/repositories/documents/sessionDraftRepository";

it("keeps session overrides including clears separate for guests and each student", () => {
  const storage = new Map<string, string>();
  vi.stubGlobal("sessionStorage", { getItem: storage.get.bind(storage), setItem: storage.set.bind(storage) });
  try {
    storage.set("coopl:draft:pt03", JSON.stringify({ values: { company: "legacy" } }));
    sessionDraftRepository.save("pt03", { values: { company: "" }, ink: "blue" }, "one");
    expect(sessionDraftRepository.load("pt03", "one").values).toEqual({ company: "" });
    expect(sessionDraftRepository.load("pt03", "two")).toEqual({});
    expect(sessionDraftRepository.load("pt03")).toEqual({});
  } finally {
    vi.unstubAllGlobals();
  }
});
