import { expect, it } from "vitest";
import type { Entry } from "@/models/dailyLog/Entry";
import { decodeCsv, encodeCsv } from "@/rules/dailyLog/csvText";
import {
  ENTRY_CSV_MAX_BYTES,
  ENTRY_CSV_MAX_ROWS,
  entriesToCsv,
  parseEntryCsv,
} from "@/rules/dailyLog/entryCsv";
import { planEntryImport } from "@/rules/dailyLog/entryImport";
import { toEntryMap } from "@/rules/dailyLog/entries";

const full: Entry = {
  day: "2026-12-01",
  status: "working",
  note: "ทดสอบ, \"อ้างอิง\"\nบรรทัดสอง",
  startTime: "08:30",
  endTime: "17:30",
  issues: "ปัญหา\nและวิธีแก้",
};

it("round-trips entries through the portable CSV format", () => {
  const csv = entriesToCsv([full, { day: "2026-12-02", status: "leave", note: "" }]);
  expect(csv.startsWith("\uFEFFdate,status,note,startTime,endTime,issues\r\n")).toBe(true);
  expect(parseEntryCsv(csv)).toEqual({
    ok: true,
    data: {
      entries: [full, { day: "2026-12-02", status: "leave", note: "" }],
      rejected: [],
      rowCount: 2,
    },
  });
});

it("parses CRLF, LF and quoted fields, and pads missing trailing columns", () => {
  const csv = "date,status,note,startTime,endTime,issues\n"
    + "2026-12-01,working,งาน,08:30,17:30,ปัญหา\n"
    + "2026-12-02,leave,ลา";
  expect(decodeCsv("\uFEFFa,\"b,c\",\"d\"\"e\"\r\nf,g,h\r\n")).toEqual([
    ["a", "b,c", 'd"e'],
    ["f", "g", "h"],
  ]);
  expect(parseEntryCsv(csv)).toEqual({
    ok: true,
    data: {
      entries: [
        { day: "2026-12-01", status: "working", note: "งาน", startTime: "08:30", endTime: "17:30", issues: "ปัญหา" },
        { day: "2026-12-02", status: "leave", note: "ลา" },
      ],
      rejected: [],
      rowCount: 2,
    },
  });
});

it("reports file-level CSV problems", () => {
  expect(parseEntryCsv("")).toEqual({ ok: false, error: "empty" });
  expect(parseEntryCsv("\uFEFF\r\n\r\n")).toEqual({ ok: false, error: "empty" });
  expect(parseEntryCsv("Date (ISO),Date,Day,Status,Note\n2026-12-01,1 Dec,Mon,Working,งาน"))
    .toEqual({ ok: false, error: "invalid-header" });
  expect(parseEntryCsv("date,status,note,startTime,endTime,issues\n\"broken"))
    .toEqual({ ok: false, error: "invalid-csv" });
  expect(parseEntryCsv(`date,status,note,startTime,endTime,issues\n${"x".repeat(ENTRY_CSV_MAX_BYTES)}`))
    .toEqual({ ok: false, error: "too-large" });
  const many = Array.from({ length: ENTRY_CSV_MAX_ROWS + 1 }, (_, index) =>
    `2026-12-01,working,${index},,,`);
  expect(parseEntryCsv(`date,status,note,startTime,endTime,issues\n${many.join("\n")}`))
    .toEqual({ ok: false, error: "too-many-rows" });
});

it("rejects invalid rows with their file row numbers and keeps the rest", () => {
  const csv = [
    "date,status,note,startTime,endTime,issues",
    "2026-02-30,working,bad date,,,",
    "2026-12-01,working,ok,,,",
    "2026-12-02,holiday,bad status,,,",
    "2026-12-03,working,bad time,25:00,,",
    "2026-12-01,working,duplicate,,,",
    "2026-12-04,leave,vacation,08:00,17:00,still kept",
    "2026-12-05,working,ok,,,issues,extra",
  ].join("\r\n");
  const result = parseEntryCsv(csv);
  expect(result.ok).toBe(true);
  if (!result.ok) return;
  expect(result.data.entries).toEqual([
    { day: "2026-12-01", status: "working", note: "ok" },
    { day: "2026-12-04", status: "leave", note: "vacation", issues: "still kept" },
  ]);
  expect(result.data.rejected).toEqual([
    { row: 2, reason: "invalid-date" },
    { row: 4, reason: "invalid-status" },
    { row: 5, reason: "invalid-time" },
    { row: 6, reason: "duplicate-date" },
    { row: 8, reason: "invalid-row" },
  ]);
  expect(result.data.rowCount).toBe(7);
});

it("plans imports by keeping or replacing dates already in the log", () => {
  const entries = [full, { day: "2026-12-02", status: "leave" as const, note: "" }];
  const existing = toEntryMap([{ day: "2026-12-02", status: "working", note: "เดิม" }]);
  expect(planEntryImport(entries, existing, false)).toEqual({
    conflicts: [entries[1]],
    toImport: [full],
  });
  expect(planEntryImport(entries, existing, true)).toEqual({
    conflicts: [entries[1]],
    toImport: entries,
  });
});

it("encodes and decodes a cell with every CSV special character", () => {
  const rows = [["a", "b,c", 'say "hi"', "x\ny", "z\rz"]];
  expect(decodeCsv(encodeCsv(rows))).toEqual(rows);
});
