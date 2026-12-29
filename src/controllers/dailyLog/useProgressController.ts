import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { missingWorkdays } from "@/rules/dailyLog/internship";
import { summarizeProgress } from "@/rules/dailyLog/progressSummary";
import { ROUTES } from "@/shared/config/routes";
import { today } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatDateRange } from "@/shared/lib/localDate";
import { useEntriesController } from "./useEntriesController";

/** Progress for the home page, which also works while entries are loading. */
export function useProgressController({ id, period, workingDays }: LogOwner) {
  const { language, t } = useLanguage();
  const state = useEntriesController(id);
  const periodText = t("log.period.label", {
    range: formatDateRange(period.start, period.end, language),
  });
  const entries = state.status === "ready" ? state.log.entries : undefined;
  const now = today();
  const progress = summarizeProgress(period, entries ?? new Map(), now, workingDays, language);
  return {
    periodText,
    entriesFailed: state.status === "failed",
    retryEntries: state.status === "failed" ? state.retry : undefined,
    missingDays: entries ? missingWorkdays(period, entries, now, workingDays) : [],
    progress: {
      elapsedPercent: progress.elapsedPercent,
      week: progress.phase === "active" ? progress.week : undefined,
      totalWeeks: progress.totalWeeks,
      remainingWorkdays: progress.remainingWorkdays,
      workdayPercent: progress.workdayPercent,
      elapsedWorkdays: progress.elapsedWorkdays,
      totalWorkdays: progress.totalWorkdays,
      recordedDays: entries ? progress.recordedDays : undefined,
    },
    nextStepTo: entries && progress.phase === "active" ? ROUTES.logDay("today") : ROUTES.dailyLog,
    nextStep: entries ? progress.nextStep : t("log.progress.nextOpen"),
    today: entries ? progress.today : {
      tone: "off" as const,
      text: state.status === "failed"
        ? t("log.progress.loadFailed")
        : t("log.progress.loading"),
    },
  };
}
