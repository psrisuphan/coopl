/** Pen colours for typed text, used by the preview, the PDF and the picker. */
export const INKS = {
  black: { label: "สีดำ", color: "#000000" },
  blue: { label: "สีน้ำเงิน", color: "#1A3FB0" },
} as const;

export type InkName = keyof typeof INKS;

export const DEFAULT_INK: InkName = "black";

export function isInkName(value: unknown): value is InkName {
  return typeof value === "string" && Object.hasOwn(INKS, value);
}
