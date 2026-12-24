import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type RGB } from "pdf-lib";
import type { PlacedText } from "../domain/types";

interface PdfInput {
  template: ArrayBuffer | Uint8Array;
  font: ArrayBuffer | Uint8Array;
  texts: PlacedText[];
  /** "#RRGGBB" */
  color: string;
}

function parseColor(hex: string): RGB {
  const channel = (start: number) => parseInt(hex.slice(start, start + 2), 16) / 255;
  return rgb(channel(1), channel(3), channel(5));
}

/** Write the placed texts on top of a blank form. */
export async function writePdf(input: PdfInput): Promise<Uint8Array<ArrayBuffer>> {
  const pdf = await PDFDocument.load(input.template);
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(input.font, { subset: true });
  const color = parseColor(input.color);

  for (const { page: pageIndex, text, x, baseline, fontSize } of input.texts) {
    const page = pdf.getPage(pageIndex);
    // PDF measures y from the bottom of the page; our layout from the top.
    page.drawText(text, { x, y: page.getHeight() - baseline, size: fontSize, font, color });
  }
  return new Uint8Array(await pdf.save());
}
