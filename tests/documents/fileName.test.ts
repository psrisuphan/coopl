import { expect, it } from "vitest";
import { toPdfFileName } from "@/rules/documents/fileName";

it.each([
  ["PT-01_6400_สมชาย", "PT-01_6400_สมชาย.pdf"],
  ["report.pdf", "report.pdf"],
  ["report.PDF", "report.pdf"],
  ['a/b\\c:"d"', "abcd.pdf"],
  [" ... ", "document.pdf"],
])("%j is saved as %j", (typed, expected) => {
  expect(toPdfFileName(typed)).toBe(expected);
});
