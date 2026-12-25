import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { countRecordedDays } from "@/rules/dailyLog/internship";
import { summarizeProgress } from "@/rules/dailyLog/progressSummary";
import { today } from "@/shared/lib/days";
import { formatThaiDateRange } from "@/shared/lib/thaiDate";
import { useEntriesController } from "./useEntriesController";

const NOT_LOADED = {
  stats: ["สัปดาห์", "บันทึกแล้ว", "วันทำงาน"].map((label) => ({ label, value: "—" })),
  nextStep: "เปิดบันทึกงาน",
  recordedText: "ปฏิทินและส่งออก",
};

/** Progress for the home page, which also works while entries are loading. */
export function useProgressController({ id, period }: LogOwner) {
  const state = useEntriesController(id);
  const periodText = `ช่วงฝึกงาน ${formatThaiDateRange(period.start, period.end)}`;
  if (state.status !== "ready") return { periodText, ...NOT_LOADED };

  const { entries } = state.log;
  return {
    periodText,
    ...summarizeProgress(period, entries, today()),
    recordedText: `บันทึกแล้ว ${countRecordedDays(period, entries)} วัน`,
  };
}
