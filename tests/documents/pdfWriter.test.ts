import { readFile } from "node:fs/promises";
import { PDFDocument } from "pdf-lib";
import { expect, it } from "vitest";
import { FORM_IDS } from "@/features/documents/models/FormId";
import { bundledFormRepository } from "@/features/documents/repositories/bundledFormRepository";
import { layoutForm } from "@/features/documents/rules/formLayout";
import { writePdf } from "@/features/documents/services/pdfWriter";

const MAX_ADDED_SIZE = 300_000; // the font must be subset, not embedded whole

function readTemplate(id: string) {
  const code = id.replace("pt", "CPE-PT-");
  return readFile(`src/features/documents/data/blank/${code}.pdf`);
}

it.each(FORM_IDS)("writes %s with the same pages as the blank form", async (id) => {
  const form = bundledFormRepository.getForm(id);
  const [template, font] = await Promise.all([
    readTemplate(id),
    readFile("src/shared/assets/fonts/THSarabunNew.ttf"),
  ]);
  const values = { name_th: "ป้าปิ่น", name: "ป้าปิ่น", student_name: "ป้าปิ่น" };

  const pdf = await writePdf({ template, font, layout: layoutForm(form, values), ink: "blue" });

  expect((await PDFDocument.load(pdf)).getPageCount()).toBe(form.pages.length);
  expect(pdf.length - template.length).toBeLessThan(MAX_ADDED_SIZE);
});
