import fontAdvances from "@/features/documents/data/fontAdvances.json";
import type { Slot } from "@/models/documents/Slot";

const DEFAULT_FONT_SIZE = 16;
export const MIN_FONT_SIZE = 11;
const FONT_SIZE_STEP = 0.5;

/** Gap between the start of a dotted line and the text written on it. */
export const TEXT_INSET = 2;

const advances = new Map(Object.entries(fontAdvances));

const INVISIBLE_CHARACTERS = /[\u200B-\u200D\uFEFF]/g;

/** Text as it will be printed: one line, single spaces, nothing invisible. */
export function normalizeText(text: string): string {
  return text.replace(INVISIBLE_CHARACTERS, "").trim().replace(/\s+/g, " ");
}

export function isPrintable(text: string): boolean {
  return [...text].every((character) => advances.has(character));
}

export function textWidth(text: string, fontSize: number): number {
  const units = [...text].reduce(
    (total, character) => total + (advances.get(character) ?? 0),
    0,
  );
  return units * fontSize;
}

function fits(text: string, slot: Slot, fontSize: number): boolean {
  return textWidth(text, fontSize) <= slot.x1 - slot.x0 - TEXT_INSET;
}

/** The largest allowed font size that fits the slot, or null if none does. */
export function fitFontSize(text: string, slot: Slot): number | null {
  for (let size = DEFAULT_FONT_SIZE; size >= MIN_FONT_SIZE; size -= FONT_SIZE_STEP) {
    if (fits(text, slot, size)) return size;
  }
  return null;
}

/**
 * The longest start of `text` that fits the slot at full size. Breaks at a
 * space when there is one; Thai often has none, so it may break anywhere.
 */
function takeLine(text: string, slot: Slot): string {
  if (fits(text, slot, DEFAULT_FONT_SIZE)) return text;

  let line = "";
  for (const character of text) {
    if (!fits(line + character, slot, DEFAULT_FONT_SIZE)) break;
    line += character;
  }
  const lastSpace = text.lastIndexOf(" ", line.length);
  return lastSpace > 0 ? text.slice(0, lastSpace) : line;
}

/**
 * Spread text over consecutive slots, one line each. Only the last slot may
 * use a smaller font. Returns null when the text does not fit.
 */
export function splitIntoLines(text: string, slots: Slot[]): string[] | null {
  const lines: string[] = [];
  let remaining = text;

  for (const slot of slots.slice(0, -1)) {
    if (!remaining) return lines;
    const line = takeLine(remaining, slot);
    if (!line) return null;
    lines.push(line.trim());
    remaining = remaining.slice(line.length).trim();
  }

  const lastSlot = slots.at(-1);
  if (!remaining) return lines;
  if (!lastSlot || fitFontSize(remaining, lastSlot) === null) return null;
  return [...lines, remaining];
}
