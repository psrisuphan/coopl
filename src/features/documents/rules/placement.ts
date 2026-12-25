import type { PlacedText } from "@/models/documents/FormLayout";
import type { Slot } from "@/models/documents/Slot";
import { fitFontSize, MIN_FONT_SIZE, TEXT_INSET, textWidth } from "./textFitting";

/** Lifts text so it sits just above the dotted line instead of on it. */
const LINE_CLEARANCE = 1.5;

export type Alignment = "start" | "centre";

function placeAt(text: string, slot: Slot, align: Alignment, fontSize: number): PlacedText {
  const spareWidth = slot.x1 - slot.x0 - textWidth(text, fontSize);
  const x = slot.x0 + (align === "centre" ? spareWidth / 2 : TEXT_INSET);
  return { page: slot.page, text, x, baseline: slot.baseline - LINE_CLEARANCE, fontSize };
}

/** Place one line of the user's text, or return null when it does not fit. */
export function placeText(text: string, slot: Slot, align: Alignment): PlacedText | null {
  const fontSize = fitFontSize(text, slot);
  return fontSize === null ? null : placeAt(text, slot, align, fontSize);
}

/** Place a mark or number that we worked out ourselves. It is never left out. */
export function placeMark(text: string, slot: Slot): PlacedText {
  return placeAt(text, slot, "centre", fitFontSize(text, slot) ?? MIN_FONT_SIZE);
}
