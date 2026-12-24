import { expect, it } from "vitest";
import { formatThaiDate } from "@/features/documents/domain/thaiDate";

it.each([
  ["2026-01-05", "5 มกราคม 2569"],
  ["2025-12-31", "31 ธันวาคม 2568"],
  ["", ""],
  ["not a date", ""],
])("%j is printed as %j", (isoDate, expected) => {
  expect(formatThaiDate(isoDate)).toBe(expected);
});
