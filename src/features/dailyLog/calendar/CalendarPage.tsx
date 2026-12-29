import { useCalendarController } from "@/controllers/dailyLog/useCalendarController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import heroArt from "@/shared/assets/art/hero-daily-log.svg";
import { Notice } from "@/shared/components/Notice/Notice";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { PageHero } from "@/shared/components/PageHero/PageHero";
import { useLanguage } from "@/shared/i18n/languageContext";
import { DayEditor } from "../editor/DayEditor";
import { CalendarToolbar } from "./CalendarToolbar";
import { InternshipView } from "./InternshipView";
import { MonthView } from "./MonthView";

export function CalendarPage({ owner, log }: { owner: LogOwner; log: DailyLog }) {
  const calendar = useCalendarController(owner, log);
  const { t } = useLanguage();

  return (
    <>
      <PageHero
        title={t("log.hero.title")}
        note={{ icon: "work", text: calendar.periodText }}
        stats={calendar.progress.stats}
        percent={calendar.progress.elapsedPercent}
        tone="blue"
        art={heroArt}
      />
      <PageBody>
        <CalendarToolbar calendar={calendar} />
        {calendar.message && <Notice tone="success">{calendar.message}</Notice>}
        {calendar.view === "month" ? (
          <MonthView weeks={calendar.weeks} onOpen={calendar.open} />
        ) : (
          <InternshipView weeks={calendar.weeks} onOpen={calendar.open} />
        )}
      </PageBody>
      {calendar.openDay && (
        <DayEditor
          key={calendar.openDay}
          day={calendar.openDay}
          owner={owner}
          log={log}
          onClose={calendar.close}
          onDone={calendar.finish}
        />
      )}
    </>
  );
}
