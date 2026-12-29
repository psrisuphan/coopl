import { Skeleton } from "@/shared/components/Skeleton/Skeleton";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./DocumentHubSkeleton.module.css";

const GROUPS = [1, 3];

/** A list placeholder for the document tracker while the account loads. */
export function DocumentHubSkeleton() {
  const { t } = useLanguage();
  return (
    <div className={styles.page} role="status" aria-busy="true" aria-label={t("common.loadingAccount")}>
      <div className={styles.hero}>
        <Skeleton className={styles.heroTitle} />
        <Skeleton className={styles.heroArt} />
      </div>
      <div className={styles.body}>
        <div className={styles.summary}>
          <Skeleton className={styles.summaryCount} />
          <Skeleton className={styles.summaryBar} />
          <Skeleton className={styles.summaryState} />
        </div>
        {GROUPS.map((rows, groupIndex) => (
          <section key={groupIndex} className={styles.group}>
            <Skeleton className={styles.groupTitle} />
            {Array.from({ length: rows }, (_, rowIndex) => (
              <article key={rowIndex} className={styles.row}>
                <div className={styles.main}>
                  <Skeleton className={styles.art} />
                  <div className={styles.text}>
                    <Skeleton className={styles.code} />
                    <Skeleton className={styles.rowTitle} />
                  </div>
                </div>
                <div className={styles.controls}>
                  <div className={styles.control}>
                    <Skeleton className={styles.controlLabel} />
                    <Skeleton className={styles.controlInput} />
                  </div>
                  <div className={styles.control}>
                    <Skeleton className={styles.controlLabel} />
                    <Skeleton className={styles.controlInput} />
                  </div>
                </div>
              </article>
            ))}
          </section>
        ))}
      </div>
    </div>
  );
}
