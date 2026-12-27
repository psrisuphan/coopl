import fontkit from "@pdf-lib/fontkit";
import { PDFArray, PDFDocument, PDFName, rgb, type RGB } from "pdf-lib";
import type { FormLayout } from "@/models/documents/FormLayout";
import type { InkName } from "@/models/documents/InkName";
import { INKS } from "@/rules/documents/inks";

interface PdfInput {
  template: ArrayBuffer | Uint8Array;
  font: ArrayBuffer | Uint8Array;
  layout: FormLayout;
  ink: InkName;
}

/** Turn "#RRGGBB" into the colour type of the PDF library. */
function parseColor(hex: string): RGB {
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16) / 255;
  return rgb(channel(1), channel(3), channel(5));
}

/**
 * Write the layout on top of a blank form. PDF measures y from the bottom of
 * the page while a layout measures from the top, so y is flipped here.
 */
export async function writePdf(input: PdfInput): Promise<Uint8Array<ArrayBuffer>> {
  const { layout, ink: documentInk } = input;
  const source = await PDFDocument.load(input.template);
  const pdf = layout.templatePages ? await PDFDocument.create() : source;
  if (layout.templatePages) {
    for (const page of await pdf.copyPages(source, layout.templatePages)) {
      // pdf-lib shares the Contents array across copies of the same sheet.
      // Keep the blank streams shared, but append each day's text to its own page.
      const contents = page.node.Contents();
      if (contents instanceof PDFArray) page.node.set(PDFName.of("Contents"), contents.clone());
      pdf.addPage(page);
    }
  }
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(input.font, { subset: true });

  // Pictures go first so that notes stay readable on top of them.
  for (const { page: pageIndex, url, x, y, width, height } of layout.pictures) {
    const page = pdf.getPage(pageIndex);
    const image = await pdf.embedJpg(url);
    page.drawImage(image, { x, y: page.getHeight() - y - height, width, height });
  }

  for (const { page: pageIndex, text, x, baseline, fontSize, ink } of layout.texts) {
    const page = pdf.getPage(pageIndex);
    const color = parseColor(INKS[ink ?? documentInk].color);
    page.drawText(text, { x, y: page.getHeight() - baseline, size: fontSize, font, color });
  }
  return new Uint8Array(await pdf.save());
}
