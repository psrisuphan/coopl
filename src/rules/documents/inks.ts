import type { InkName } from "@/models/documents/InkName";

/** Name and colour of every pen, for the picker, the preview and the PDF. */
export const INKS: Record<InkName, { label: string; color: string }> = {
  black: { label: "สีดำ", color: "#000000" },
  blue: { label: "สีน้ำเงิน", color: "#1A3FB0" },
};

export const DEFAULT_INK: InkName = "black";

export function isInkName(value: unknown): value is InkName {
  return typeof value === "string" && Object.hasOwn(INKS, value);
}
