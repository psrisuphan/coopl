import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { expect, it } from "vitest";
import form from "@/features/documents/data/forms/pt01/form.json";
import { layoutForm } from "@/features/documents/domain/formLayout";
import { INKS } from "@/features/documents/domain/inks";
import type { DocumentForm } from "@/features/documents/domain/types";
import { writePdf } from "@/features/documents/services/pdfWriter";

const MAX_FILE_SIZE = 400_000; // the font must be subset, not embedded whole

it("writes a small PDF with the same pages as the blank form", async () => {
  const [template, font] = await Promise.all([
    readFile("src/features/documents/data/blank/CPE-PT-01.pdf"),
    readFile("src/shared/assets/fonts/THSarabunNew.ttf"),
  ]);
  const { texts } = layoutForm(form as DocumentForm, { name_th: "บริษัท ป้าปิ่น น้ำใจ" });

  const pdf = await writePdf({ template, font, texts, color: INKS.blue.color });

  expect((await PDFDocument.load(pdf)).getPageCount()).toBe(form.pages.length);
  expect(pdf.length).toBeGreaterThan(template.length);
  expect(pdf.length).toBeLessThan(MAX_FILE_SIZE);
});
