import { expect, it } from "vitest";
import { toPdfFileName } from "@/features/documents/domain/fileName";

it.each([
  ["PT-01_6400_สมชาย", "PT-01_6400_สมชาย.pdf"],
  ["report.pdf", "report.pdf"],
  ["report.PDF", "report.pdf"],
  ['a/b\\c:"d"', "abcd.pdf"],
  [" ... ", "document.pdf"],
])("%j is saved as %j", (typed, expected) => {
  expect(toPdfFileName(typed)).toBe(expected);
});
