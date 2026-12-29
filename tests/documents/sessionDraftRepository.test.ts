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

function setupStorage() {
  const data = new Map<string, string>();
  return {
    data, getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
    removeItem: (key: string) => data.delete(key),
  };
}

it("moves only the selected draft between tab and device and deletes both copies", () => {
  const tab = setupStorage();
  const device = setupStorage();
  vi.stubGlobal("sessionStorage", tab);
  vi.stubGlobal("localStorage", device);
  try {
    const draft = { values: { "2027-01-01:issues": "", start: "2027-01-01" }, ink: "blue" } as const;
    const repo = sessionDraftRepository;
    repo.save("pt02", draft, "a");
    expect(device.data.size).toBe(0);
    expect(repo.save("pt02", draft, "a", true, true)).toBe(true);
    expect(tab.data.size).toBe(0);
    expect(repo.load("pt02", "a")).toEqual({ ...draft, persistent: true });
    expect(repo.load("pt02", "b")).toEqual({});
    expect(repo.load("pt02")).toEqual({});
    expect(repo.load("pt01", "a")).toEqual({});
    expect(repo.save("pt02", draft, "a", false, true)).toBe(true);
    expect(device.data.size).toBe(0);
    expect(repo.remove("pt02", "a")).toBe(true);
    expect(repo.load("pt02", "a")).toEqual({});
  } finally {
    vi.unstubAllGlobals();
  }
});

it("keeps the scoped tab draft when device data is malformed or storage is full", () => {
  const tab = setupStorage();
  const device = setupStorage();
  const old = { values: { name: "test" }, ink: "black" };
  tab.setItem("coopl:draft:a:pt04", JSON.stringify(old));
  device.setItem("coopl:draft:v1:a:pt04", '{"ink":"blue","values":{"name":1}}');
  vi.stubGlobal("sessionStorage", tab);
  vi.stubGlobal("localStorage", { ...device, setItem() { throw new Error("full"); } });
  try {
    const repo = sessionDraftRepository;
    expect(repo.load("pt04", "a")).toEqual({ ...old, persistent: false });
    expect(repo.save("pt04", { values: {}, ink: "blue" }, "a", true, true)).toBe(false);
    expect(repo.load("pt04", "a").values).toEqual(old.values);
    repo.remove("pt04", "a");
    expect(repo.load("pt04", "a")).toEqual({});
  } finally {
    vi.unstubAllGlobals();
  }
});

it.each(["delete", "opt out", "clear storage"])(
  "does not let a late autosave resurrect a shared draft after %s", action => {
    const tab = setupStorage();
    const device = setupStorage();
    vi.stubGlobal("sessionStorage", tab);
    vi.stubGlobal("localStorage", device);
    try {
      const repo = sessionDraftRepository;
      const draft = { values: { road: "old" }, ink: "blue" } as const;
      expect(repo.save("pt04", draft, "a", true, true)).toBe(true);
      expect(repo.readDevice("pt04", "a")).toEqual(draft);
      if (action === "delete") repo.remove("pt04", "a");
      if (action === "opt out") repo.save("pt04", draft, "a", false, true);
      if (action === "clear storage") device.data.clear();
      expect(repo.save("pt04", draft, "a", true)).toBe("removed");
      expect(repo.readDevice("pt04", "a")).toBeNull();
      expect(repo.load("pt04", "a").values).toEqual(action === "opt out" ? draft.values : undefined);
      expect(repo.save("pt04", draft, "a", true, true)).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  },
);

it("distinguishes inaccessible storage from a deleted draft", () => {
  vi.stubGlobal("localStorage", { getItem() { throw new Error("blocked"); } });
  try {
    expect(sessionDraftRepository.readDevice("pt02", "a")).toBeUndefined();
    expect(sessionDraftRepository.save("pt02", { values: {}, ink: "black" }, "a", true)).toBe(false);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("keeps a tab-only draft independent when another tab shares the same form", () => {
  const tab = setupStorage();
  const device = setupStorage();
  vi.stubGlobal("sessionStorage", tab);
  vi.stubGlobal("localStorage", device);
  try {
    const repo = sessionDraftRepository;
    const shared = { values: { road: "shared" }, ink: "blue" } as const;
    repo.save("pt04", { values: { road: "private" }, ink: "black" }, "a");
    device.setItem(repo.key("pt04", "a"), JSON.stringify(shared));
    expect(repo.load("pt04", "a").values?.road).toBe("private");
    expect(repo.remove("pt04", "a", false)).toBe(true);
    expect(repo.readDevice("pt04", "a")).toEqual(shared);
  } finally {
    vi.unstubAllGlobals();
  }
});
