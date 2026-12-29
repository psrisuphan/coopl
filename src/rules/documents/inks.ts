import type { InkName } from "@/models/documents/InkName";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";

/** Name and colour of every pen, for the picker, the preview and the PDF. */
export const INKS: Record<InkName, { label: string; color: string }> = {
  black: { label: "สีดำ", color: "#000000" },
  blue: { label: "สีน้ำเงิน", color: "#1A3FB0" },
};

export const DEFAULT_INK: InkName = "black";

/** Name of a pen in the interface language. */
export function inkLabel(ink: InkName, language: Language = "th"): string {
  return translate(language, ink === "blue" ? "docs.ink.blue" : "docs.ink.black");
}

export function isInkName(value: unknown): value is InkName {
  return typeof value === "string" && Object.hasOwn(INKS, value);
}
