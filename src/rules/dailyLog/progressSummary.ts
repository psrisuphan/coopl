import type { EntryMap } from "@/models/dailyLog/Entry";
import type { InternshipPeriod } from "@/models/dailyLog/InternshipPeriod";
import type { InternshipPhase } from "@/models/dailyLog/InternshipProgress";
import type { ProgressSummary } from "@/models/dailyLog/ProgressSummary";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";
import type { Day } from "@/shared/lib/days";
import { statusLabel } from "./entries";
import { measureProgress } from "./internship";
import { isWorkday } from "./workdays";

/** What to say about today when nothing is recorded. */
const TODAY_KEYS: Record<InternshipPhase, string> = {
  before: "log.progress.before",
  active: "log.progress.todayUnrecorded",
  after: "log.progress.after",
};

/** Put the progress of an internship into words. */
export function summarizeProgress(
  period: InternshipPeriod,
  entries: EntryMap,
  today: Day,
  workingDays?: string,
  language: Language = "th",
): ProgressSummary {
  const t = (key: Parameters<typeof translate>[1]) => translate(language, key);
  const progress = measureProgress(period, entries, today, workingDays);
  const { elapsedWorkdays, totalWorkdays } = progress;
  const isActive = progress.phase === "active";
  const entry = isActive ? entries.get(today) : undefined;

  return {
    remainingWorkdays: totalWorkdays - elapsedWorkdays,
    workdayPercent: totalWorkdays ? Math.round(100 * elapsedWorkdays / totalWorkdays) : null,
    stats: [
      { label: t("log.progress.week"), value: isActive ? `${progress.week}/${progress.totalWeeks}` : "—" },
      { label: t("log.progress.recorded"), value: String(progress.recordedDays) },
      { label: t("log.progress.workdays"), value: totalWorkdays ? `${elapsedWorkdays}/${totalWorkdays}` : "—" },
    ],
    ...progress,
    today: entry
      ? {
          tone: "done",
          text: translate(language, "log.progress.todayDone", {
            status: statusLabel(entry.status, language),
          }),
        }
      : isActive && !isWorkday(today, workingDays)
        ? { tone: "off", text: t("log.progress.todayOff") }
        : {
            tone: progress.phase === "active" ? "todo" : "off",
            text: translate(language, TODAY_KEYS[progress.phase] as Parameters<typeof translate>[1]),
          },
    nextStep: !isActive
      ? t("log.progress.nextOpen")
      : entry ? t("log.progress.nextView") : t("log.progress.nextLog"),
  };
}
