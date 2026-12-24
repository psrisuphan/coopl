import { expect, it } from "vitest";
import writeExcelFile from "write-excel-file/node";
import type { Entry } from "@/features/dailyLog/models/Entry";
import { buildWorkbook } from "@/features/dailyLog/services/workbook";

const pair = { soft: "#ffffff", text: "#000000" };
const colors = {
  accent: "#0000ff",
  onAccent: "#ffffff",
  line: "#cccccc",
  status: { working: pair, leave: pair, public_holiday: pair },
};
const entry = (note: string): Entry => ({ day: "2026-12-03", status: "working", note });

function noteCell(note: string) {
  return buildWorkbook([entry(note)], colors).rows[1]?.at(-1);
}

it("keeps a note that looks like a formula as text", () => {
  expect(noteCell("=1+1")).toMatchObject({ type: String, value: "=1+1" });
});

it("makes rows taller for long notes, up to a limit", () => {
  expect(noteCell("สั้น")).toMatchObject({ height: 22 });
  expect(noteCell("a\nb\nc")).toMatchObject({ height: 43.5 });
  expect(noteCell("a\n".repeat(50))).toMatchObject({ height: 150 });
});

it("is accepted by the Excel writer", async () => {
  const { rows, sheet, defaults } = buildWorkbook([entry("=1+1")], colors);

  const file = await writeExcelFile(rows, sheet, defaults).toBuffer();

  expect(file.subarray(0, 2).toString()).toBe("PK"); // an .xlsx file is a zip
});
