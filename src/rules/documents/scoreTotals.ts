import type { PlacedText } from "@/models/documents/FormLayout";
import type { FormValues } from "@/models/documents/FormValues";
import type { ScoreTotals } from "@/models/documents/ScoreTotals";
import { placeMark } from "./placement";

const THAI_DIGITS = "๐๑๒๓๔๕๖๗๘๙";
const PLAIN_NUMBER = /^\d+(\.\d*)?$|^\.\d+$/;

/** Read a score typed with Arabic or Thai digits; null when it is not a number. */
function parseScore(value: string | undefined): number | null {
  const text = (value ?? "")
    .trim()
    .replace(/[๐-๙]/g, (digit) => String(THAI_DIGITS.indexOf(digit)));
  return PLAIN_NUMBER.test(text) ? Number(text) : null;
}

/** At most two decimals, halves rounded up, without trailing zeros. */
function formatScore(score: number): string {
  return String(Number(score.toFixed(2)));
}

/** Sum of the scores, or null until every one of them is a number. */
function sumScores(keys: string[], values: FormValues): number | null {
  let sum = 0;
  for (const key of keys) {
    const score = parseScore(values[key]);
    if (score === null) return null;
    sum += score;
  }
  return sum;
}

/** Fill in the staff totals of each complete group, and the grand total. */
export function layoutScoreTotals(totals: ScoreTotals, values: FormValues): PlacedText[] {
  const texts: PlacedText[] = [];
  let grandTotal: number | null = 0;

  for (const { scoreKeys, divisor, sumSlot, resultSlot } of totals.groups) {
    const sum = sumScores(scoreKeys, values);
    if (sum === null) {
      grandTotal = null;
      continue;
    }
    const result = sum / divisor;
    texts.push(placeMark(formatScore(sum), sumSlot));
    if (resultSlot) texts.push(placeMark(formatScore(result), resultSlot));
    if (grandTotal !== null) grandTotal += result;
  }

  if (grandTotal !== null && totals.grandTotalSlot) {
    texts.push(placeMark(formatScore(grandTotal), totals.grandTotalSlot));
  }
  return texts;
}
