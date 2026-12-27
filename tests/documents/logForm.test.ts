import { readFile } from "node:fs/promises";
import { PDFArray, PDFDocument } from "pdf-lib";
import { expect, it } from "vitest";
import { describeEntry } from "@/rules/dailyLog/entries";
import { layoutLogForm, selectLogRows } from "@/rules/documents/logForm";
import { textWidth } from "@/rules/documents/textFitting";
import { writePdf } from "@/services/documents/pdfWriter";

const details = {
  name: "สมชาย ใจดี", studentId: "12345", year: "2569", workplace: "บริษัท ตัวอย่าง",
  supervisor: "สมหญิง ใจดี", position: "หัวหน้า", hours: "08:30-17:30",
};
const records = Array.from({ length: 15 }, (_, i) => ({
  day: `2026-12-${String(i + 1).padStart(2, "0")}`,
  description: `งานวันที่ ${i + 1}`,
  working: true,
}));
const rows = selectLogRows(records, "", "", details.hours, {});

it("keeps the saved status when the note is empty or the student was away", () => {
  const day = "2026-12-01";
  expect(describeEntry({ day, status: "working", note: " " })).toBe("ทำงาน");
  expect(describeEntry({ day, status: "working", note: "งาน" })).toBe("งาน");
  expect(describeEntry({ day, status: "leave", note: "ลาป่วย" })).toBe("ลาป่วย");
  expect(describeEntry({ day, status: "leave", note: "ไปพบแพทย์" })).toBe("ลา · ไปพบแพทย์");
  expect(describeEntry({ day, status: "public_holiday", note: "" })).toBe("วันหยุดราชการ");
});

it("selects saved dates inclusively and applies overrides only to the export", () => {
  const saved = [records[4]!, { ...records[2]!, working: false }, records[1]!, records[0]!];
  const selected = selectLogRows(saved, "2026-12-02", "2026-12-05", details.hours, {
    "2026-12-05": { hours: "10:00", description: "แก้ไข", issues: "ไม่มี" },
  });
  expect(selected.map((row) => row.day)).toEqual(["2026-12-02", "2026-12-03", "2026-12-05"]);
  expect(selected.map((row) => row.hours)).toEqual([details.hours, "", "10:00"]);
  expect(selected[2]).toMatchObject({ description: "แก้ไข", issues: "ไม่มี" });
  expect(saved[0]!.description).toBe("งานวันที่ 5");
  expect(selectLogRows(records, "2027-01-01", "", "", {})).toEqual([]);
});

it.each([1, 4, 5, 9, 10, 14, 15])("paginates %i days with a single cover", (count) => {
  const { errors, templatePages, layout, rowPages } = layoutLogForm(details, rows.slice(0, count));
  expect(errors).toEqual([]);
  expect(templatePages).toEqual([0, ...Array(Math.ceil((count - 4) / 5)).fill(1)]);
  expect(rowPages).toEqual(rows.slice(0, count).map((_, i) => Math.floor((i + 1) / 5)));
  expect(layout.texts.filter((t) => t.text === details.name)).toHaveLength(templatePages.length);
  expect(layout.texts.some((t) => t.text === "01/12/2569")).toBe(true);
});

it("continues both columns across sheets without losing Thai marks or clipping text", () => {
  const description = "พื้นที่".repeat(300);
  const issues = Array.from({ length: 51 }, (_, i) => "ข้อ " + i);
  const { layout, errors, templatePages } = layoutLogForm(details, [
    { ...rows[0]!, description, issues: issues.join("\n") },
  ]);
  expect(errors).toEqual([]);
  expect(templatePages.length).toBeGreaterThan(2);
  const work = layout.texts.filter((t) => t.x === 161);
  expect(work.map((t) => t.text).join("")).toBe(description);
  expect(work.every((t) => textWidth(t.text, t.fontSize) <= 191 && !/^\p{M}/u.test(t.text))).toBe(true);
  expect(layout.texts.filter((t) => t.x === 364).map((t) => t.text)).toEqual(issues);
  expect(layout.texts.some((t) => t.text === "(ต่อ)")).toBe(true);
});

it("reports unsupported notes and overflowing header fields before download", () => {
  const { errors } = layoutLogForm({ ...details, name: "A".repeat(150) }, [
    { ...rows[0]!, description: "งาน🙂" },
  ]);
  expect(errors).toHaveLength(2);
  expect(errors[1]).toContain("01/12/2569");
});

it("writes a separate drawing stream for each repeated PDF sheet", async () => {
  const { layout } = layoutLogForm(details, rows);
  const pdf = await PDFDocument.load(await writePdf({
    template: await readFile("src/data/documents/forms/pt02/template.pdf"),
    font: await readFile("src/shared/assets/fonts/THSarabunNew.ttf"),
    layout, ink: "blue",
  }));
  expect(pdf.getPageCount()).toBe(4);
  const streams = pdf.getPages().map((page) => {
    const contents = page.node.Contents() as PDFArray;
    return contents.get(contents.size() - 1).toString();
  });
  expect(new Set(streams).size).toBe(4);
});

it("keeps stacked Thai marks clear of adjacent lines and table borders on both sheets", () => {
  const note = "ผู้ดูแลข้อมูล\nพื้นที่ที่ตั้ง\n".repeat(22);
  const { layout } = layoutLogForm(details, [{ ...rows[0]!, description: note, issues: note }]);
  for (const x of [161, 364]) {
    const lines = layout.texts.filter((t) => t.x === x);
    expect(lines).toHaveLength(44);
    for (const [index, line] of lines.entries()) {
      const borders = line.page === 0
        ? [340.8, 405.1, 469.4, 533.7, 598]
        : [185.1, 264.7, 345, 425.2, 505.5, 601.7];
      expect(line.fontSize).toBe(14);
      expect(borders.some((top, i) =>
        line.baseline >= top + 13 && line.baseline <= borders[i + 1]! - 5,
      )).toBe(true);
      const previous = lines[index - 1];
      if (previous?.page === line.page) expect(line.baseline - previous.baseline).toBeGreaterThan(16);
    }
  }
});
