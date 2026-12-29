import { Fragment } from "react";
import type { CalendarWeek } from "@/models/dailyLog/CalendarWeek";
import { Icon } from "@/shared/components/Icon/Icon";
import { Panel } from "@/shared/components/Panel/Panel";
import { useLanguage } from "@/shared/i18n/languageContext";
import type { Day } from "@/shared/lib/days";
import { scrollIntoViewOnce } from "@/shared/lib/scrollIntoViewOnce";
import { dayIcon } from "./dayIcon";
import styles from "./InternshipView.module.css";

interface InternshipViewProps {
  weeks: CalendarWeek[];
  onOpen: (day: Day) => void;
}

/** Every week of the internship below each other, to spot missing days. */
export function InternshipView({ weeks, onOpen }: InternshipViewProps) {
  const { t } = useLanguage();
  return (
    <Panel>
      {weeks.map(({ title, summary, isCurrent, isReserveOnly, days }) => (
        <section
          key={days[0]?.day}
          ref={isCurrent ? scrollIntoViewOnce : undefined}
          className={styles.week}
        >
          <h3>
            {title}
            {isCurrent && <strong>{t("log.calendar.thisWeek")}</strong>}
            <span title={isReserveOnly ? undefined : t("log.calendar.summaryTitle")}>{summary}</span>
          </h3>
          <div className={styles.days}>
            {days.map((day) => (
              <Fragment key={day.day}>
                {day.reserveBoundary && (
                  <p className={styles.boundary}>
                    {t("log.calendar.reserveBoundary")}
                    <span>{day.reserveBoundary}</span>
                  </p>
                )}
                <button
                  type="button"
                  className={styles.day}
                  data-reserve={day.isReserve || undefined}
                  data-outside={day.isOutside || undefined}
                  data-kind={day.kind}
                  data-status={day.kind}
                  data-future={day.isFuture || undefined}
                  aria-current={day.isToday ? "date" : undefined}
                  aria-label={day.description}
                  title={day.description}
                  onClick={() => onOpen(day.day)}
                >
                  <Icon name={dayIcon(day)} />
                  {day.weekday} {day.label}
                </button>
              </Fragment>
            ))}
          </div>
        </section>
      ))}
    </Panel>
  );
}
