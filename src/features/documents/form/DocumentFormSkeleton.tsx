import { PageBody } from "@/shared/components/PageBody/PageBody";
import { Skeleton } from "@/shared/components/Skeleton/Skeleton";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./DocumentFormSkeleton.module.css";

const FIELD_ROWS = 4;

/** A form-and-preview placeholder while the account loads. */
export function DocumentFormSkeleton() {
  const { t } = useLanguage();
  return (
    <div role="status" aria-busy="true" aria-label={t("common.loadingAccount")}>
      <PageBody>
        <div className={styles.header}>
          <Skeleton className={styles.back} />
          <Skeleton className={styles.clear} />
          <Skeleton className={styles.title} />
        </div>
        <div className={styles.drafts}>
          <Skeleton className={styles.check} />
          <Skeleton className={styles.check} />
          <Skeleton className={styles.draftStatus} />
        </div>
        <div className={styles.columns}>
          <div className={styles.form}>
            <Skeleton className={styles.sectionTitle} />
            <div className={styles.fields}>
              {Array.from({ length: FIELD_ROWS }, (_, index) => (
                <div key={index} className={styles.fieldRow}>
                  <div className={styles.field}>
                    <Skeleton className={styles.label} />
                    <Skeleton className={styles.input} />
                  </div>
                  <div className={styles.field}>
                    <Skeleton className={styles.label} />
                    <Skeleton className={styles.input} />
                  </div>
                </div>
              ))}
              <div className={styles.field}>
                <Skeleton className={styles.label} />
                <Skeleton className={styles.wideInput} />
              </div>
            </div>
          </div>
          <div className={styles.preview}>
            <Skeleton className={styles.page} />
            <Skeleton className={styles.progressLine} />
            <Skeleton className={styles.downloadBox} />
          </div>
        </div>
      </PageBody>
    </div>
  );
}
