import { Skeleton } from "@/shared/components/Skeleton/Skeleton";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./CalendarPageSkeleton.module.css";

const WEEKDAYS = 7;
const MONTH_DAYS = 35;

function hasEntry(index: number) {
  return index % 4 === 1 || index % 7 === 3;
}

/** A calendar-shaped placeholder while the account and entries load. */
export function CalendarPageSkeleton() {
  const { t } = useLanguage();
  return (
    <div className={styles.page} role="status" aria-busy="true" aria-label={t("log.loading")}>
      <div className={styles.hero}>
        <div className={styles.copy}>
          <Skeleton className={styles.title} />
          <Skeleton className={styles.note} />
          <div className={styles.stats}>
            <Skeleton className={styles.stat} />
            <Skeleton className={styles.stat} />
            <Skeleton className={styles.stat} />
          </div>
          <Skeleton className={styles.progress} />
        </div>
        <Skeleton className={styles.art} />
      </div>
      <div className={styles.body}>
        <div className={styles.toolbar}>
          <Skeleton className={styles.month} />
          <Skeleton className={styles.button} />
          <Skeleton className={styles.meter} />
          <Skeleton className={styles.segment} />
        </div>
        <div className={styles.panel}>
          <div className={styles.calendar}>
            {Array.from({ length: WEEKDAYS }, (_, index) => (
              <Skeleton key={`weekday-${index}`} className={styles.weekday} />
            ))}
            {Array.from({ length: MONTH_DAYS }, (_, index) => (
              <div key={`day-${index}`} className={styles.day}>
                <Skeleton className={styles.dayNumber} />
                {hasEntry(index) && <Skeleton className={styles.dayEntry} />}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
