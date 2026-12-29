import { expect, it } from "vitest";
import type { Entry } from "@/models/dailyLog/Entry";
import { entriesToCsv, parseEntryCsv } from "@/rules/dailyLog/entryCsv";
import { exportHeaders, toExportRow } from "@/rules/dailyLog/exportTable";
import { buildWorkbook } from "@/services/dailyLog/workbook";

const pair = { soft: "#ffffff", text: "#000000" };
const colors = {
  accent: "#0000ff",
  onAccent: "#ffffff",
  line: "#cccccc",
  status: { working: pair, leave: pair, public_holiday: pair },
};
const entry: Entry = { day: "2026-11-02", status: "working", note: "Setup" };

it("exports CSV and Excel rows in the selected language", () => {
  expect(exportHeaders("en")).toEqual(["Date (ISO)", "Date", "Day", "Status", "Note"]);
  expect(toExportRow(entry, "en")).toEqual(["2026-11-02", "2 November 2026", "Monday", "Working", "Setup"]);
  expect(toExportRow(entry, "th")).toEqual(["2026-11-02", "2 พฤศจิกายน 2569", "วันจันทร์", "ทำงาน", "Setup"]);

  const csv = entriesToCsv([entry]);
  expect(csv).toBe("\uFEFFdate,status,note,startTime,endTime,issues\r\n2026-11-02,working,Setup,,,\r\n");
  expect(parseEntryCsv(csv)).toEqual({
    ok: true,
    data: { entries: [entry], rejected: [], rowCount: 1 },
  });

  const workbook = buildWorkbook([entry], colors, "en");
  const values = (row: typeof workbook.rows[number] | undefined) =>
    row?.map((cell) => (cell as { value?: unknown }).value);
  expect(values(workbook.rows[0])).toEqual(exportHeaders("en"));
  expect(values(workbook.rows[1])).toEqual([new Date(entry.day), "2 November 2026", "Monday", "Working", "Setup"]);
  expect(workbook.sheet.sheet).toBe("My log");
});
