import type { EntryMap } from "@/models/dailyLog/Entry";
import type { InternshipPeriod } from "@/models/dailyLog/InternshipPeriod";
import type { InternshipPhase } from "@/models/dailyLog/InternshipProgress";
import type { ProgressSummary } from "@/models/dailyLog/ProgressSummary";
import type { Day } from "@/shared/lib/days";
import { STATUS_LABELS } from "./entries";
import { measureProgress } from "./internship";

/** What to say about today when nothing is recorded. */
const UNRECORDED_TODAY: Record<InternshipPhase, ProgressSummary["today"]> = {
  before: { tone: "off", text: "ยังไม่ถึงช่วงฝึกงาน" },
  active: { tone: "todo", text: "วันนี้ยังไม่ได้บันทึก" },
  after: { tone: "off", text: "สิ้นสุดการฝึกงานแล้ว" },
};

/** Put the progress of an internship into words. */
export function summarizeProgress(
  period: InternshipPeriod,
  entries: EntryMap,
  today: Day,
): ProgressSummary {
  const progress = measureProgress(period, entries, today);
  const isActive = progress.phase === "active";
  const entry = isActive ? entries.get(today) : undefined;

  return {
    stats: [
      { label: "สัปดาห์", value: isActive ? `${progress.week}/${progress.totalWeeks}` : "—" },
      { label: "บันทึกแล้ว", value: String(progress.recordedDays) },
      { label: "วันทำงาน", value: `${progress.elapsedWorkdays}/${progress.totalWorkdays}` },
    ],
    percent: progress.elapsedPercent,
    today: entry
      ? { tone: "done", text: `บันทึกวันนี้แล้ว · ${STATUS_LABELS[entry.status]}` }
      : UNRECORDED_TODAY[progress.phase],
    nextStep: !isActive ? "เปิดบันทึกงาน" : entry ? "ดูบันทึกวันนี้" : "บันทึกวันนี้",
  };
}
