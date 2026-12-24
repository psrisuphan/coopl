import { describe, expect, it } from "vitest";
import type { Entry } from "@/features/dailyLog/models/Entry";
import { toEntryMap } from "@/features/dailyLog/rules/entries";
import { toCsv } from "@/features/dailyLog/rules/exportTable";
import { measureProgress } from "@/features/dailyLog/rules/internship";
import { summarizeRecording } from "@/features/dailyLog/rules/workdays";
import { daysBetween } from "@/shared/lib/days";
import golden from "../golden/dailyLog.json";

const entries = toEntryMap(golden.entries as Entry[]);

/** The golden file is what the original Python app works out. */
describe("the daily log matches the original app", () => {
  it.each(golden.progress)("progress on $today", ({ today, ...expected }) => {
    expect(measureProgress(golden.period, entries, today)).toEqual(expected);
  });

  it.each(golden.summaries)("summary of $start to $end", ({ start, end, recorded, total }) => {
    expect(summarizeRecording(daysBetween(start, end), entries)).toEqual({ recorded, total });
  });

  it("CSV", () => {
    expect(toCsv([...entries.values()])).toBe(golden.csv);
  });
});

it("shows at least 1% on the first day of a long internship", () => {
  const period = { start: "2026-01-01", end: "2026-12-31" };

  expect(measureProgress(period, toEntryMap([]), "2026-01-01").elapsedPercent).toBe(1);
  expect(measureProgress(period, toEntryMap([]), "2025-12-31").elapsedPercent).toBe(0);
});
