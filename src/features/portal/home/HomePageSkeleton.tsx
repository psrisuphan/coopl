import { Skeleton } from "@/shared/components/Skeleton/Skeleton";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./HomePageSkeleton.module.css";

const STAT_ROWS = 3;

/** A dashboard-shaped placeholder while the account loads. */
export function HomePageSkeleton() {
  const { t } = useLanguage();
  return (
    <>
      <div className={styles.hero} role="status" aria-busy="true" aria-label={t("common.loadingAccount")}>
        <div className={styles.copy}>
          <Skeleton className={styles.title} />
          <Skeleton className={styles.note} />
          <div className={styles.chart}>
            <Skeleton className={styles.ring} />
            <div className={styles.stats}>
              {Array.from({ length: STAT_ROWS }, (_, index) => (
                <Skeleton key={index} className={styles.stat} />
              ))}
            </div>
          </div>
          <Skeleton className={styles.action} />
        </div>
        <Skeleton className={styles.art} />
      </div>
      <div className={styles.body}>
        <Skeleton className={styles.stripe} />
        <div className={styles.cards}>
          <Skeleton className={styles.card} />
          <Skeleton className={styles.card} />
        </div>
      </div>
    </>
  );
}
