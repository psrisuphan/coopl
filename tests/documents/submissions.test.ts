import { expect, it, vi } from "vitest";
import { documentCatalogService } from "@/containers/documents";
import { submissionRepository as store } from "@/repositories/documents/submissionRepository";
import { deadlineHint, STAGES, submission, upcomingDeadlines } from "@/rules/documents/submissions";
import { today } from "@/shared/lib/days";

it("lists all nine documents exactly once across the internship stages", () => {
  const documents = documentCatalogService.listDocuments();
  const ids = STAGES.flatMap(stage => documents.filter(doc => doc.stage === stage).map(doc => doc.id));
  expect(ids.sort()).toEqual(Array.from({ length: 9 }, (_, i) => "pt0" + (i + 1)));
});

it("highlights the next seven days and overdue documents until submission", () => {
  const now = today(new Date("2026-12-31T17:00:00Z"));
  const hint = (day?: string) => deadlineHint(submission("signature", day), now);
  expect(hint()).toBeUndefined();
  expect(hint("2026-12-31")).toBe("เกินกำหนด 1 วัน");
  expect(hint("2027-01-01")).toBe("ครบกำหนดวันนี้");
  expect(hint("2027-01-08")).toBe("อีก 7 วัน");
  expect(hint("2027-01-09")).toBeUndefined();
  expect(deadlineHint(submission("submitted", "2026-12-31"), now)).toBeUndefined();
  expect(submission("bad", "2027-02-29")).toEqual(submission());
});

it("isolates guest and account metadata and allows correcting a submission", () => {
  const items = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: items.get.bind(items), setItem: items.set.bind(items), removeItem: items.delete.bind(items),
  });
  try {
    const sent = submission("submitted", "2027-01-01");
    store.save("pt02", sent, "one");
    expect(store.load("pt02", "one")).toEqual(sent);
    expect(store.load("pt03", "one")).toEqual(submission());
    expect(store.load("pt02", "two")).toEqual(submission());
    expect(store.load("pt02")).toEqual(submission());
    store.save("pt02", submission("editing"), "one");
    expect(store.load("pt02", "one")).toEqual(submission("editing"));
    store.save("pt02", submission(), "one");
    expect(items.size).toBe(0);
  } finally {
    vi.unstubAllGlobals();
  }
});

it("preserves another tab's status or deadline even before its storage event arrives", async () => {
  const items = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: items.get.bind(items), setItem: items.set.bind(items), removeItem: items.delete.bind(items),
  });
  try {
    await Promise.all([
      store.update("pt04", { status: "signature" }, "a"),
      store.update("pt04", { deadline: "2027-03-10" }, "a"),
    ]);
    expect(store.load("pt04", "a")).toEqual(submission("signature", "2027-03-10"));
    await store.update("pt04", { status: "submitted" }, "a");
    expect(store.load("pt04", "a")).toEqual(submission("submitted", "2027-03-10"));
    await store.update("pt04", { deadline: "" }, "a");
    expect(store.load("pt04", "a")).toEqual(submission("submitted"));
    expect(store.load("pt04")).toEqual(submission());
  } finally {
    vi.unstubAllGlobals();
  }
});

it("orders home reminders by deadline and code across New Year without reordering the catalog", () => {
  const now = today(new Date("2026-12-31T17:00:00Z"));
  const row = (code: string, deadline: string, status = "editing") => ({
    code, deadline, hint: deadlineHint(submission(status, deadline), now),
  });
  const rows = [
    row("pt06", "2027-01-08"), row("pt05", "2027-01-08", "signature"),
    row("pt01", "2027-01-09"), row("pt03", "2026-12-31", "submitted"),
    row("pt04", ""), row("pt02", "2027-01-01"), row("pt09", "2026-12-30", "pending"),
  ];
  expect(upcomingDeadlines(rows).map(item => item.code)).toEqual(["pt09", "pt02", "pt05", "pt06"]);
  expect(rows[0]?.code).toBe("pt06");
  expect(upcomingDeadlines([row("pt02", "2027-01-01", "submitted")])).toEqual([]);
});
