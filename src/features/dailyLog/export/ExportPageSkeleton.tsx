import { Skeleton } from "@/shared/components/Skeleton/Skeleton";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./ExportPageSkeleton.module.css";

const TABLE_ROWS = 6;

/** A placeholder for the Import/Export page while the log loads. */
export function ExportPageSkeleton() {
  const { t } = useLanguage();
  return (
    <div className={styles.page} role="status" aria-busy="true" aria-label={t("log.loading")}>
      <div className={styles.hero}>
        <Skeleton className={styles.title} />
        <Skeleton className={styles.art} />
      </div>
      <div className={styles.body}>
        <div className={styles.tabs}>
          <Skeleton className={styles.tab} />
          <Skeleton className={styles.tab} />
        </div>
        <div className={styles.panel}>
          <Skeleton className={styles.panelTitle} />
          <div className={styles.fields}>
            <Skeleton className={styles.field} />
            <Skeleton className={styles.field} />
          </div>
        </div>
        <div className={styles.panel}>
          <Skeleton className={styles.panelTitle} />
          <div className={styles.table}>
            {Array.from({ length: TABLE_ROWS }, (_, index) => (
              <Skeleton key={index} className={styles.row} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
