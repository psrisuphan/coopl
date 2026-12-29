import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./DownloadReview.module.css";

/** Advisory only. A student can download a partial form for someone else to finish. */
export function DownloadReview({ reminders }: { reminders: string[] }) {
  const { t } = useLanguage();
  if (!reminders.length) return null;
  return (
    <details className={styles.review}>
      <summary>{t("docs.form.review", { count: reminders.length })}</summary>
      <ul>{reminders.map(label => <li key={label}>{label}</li>)}</ul>
      <p>{t("docs.form.reviewHint")}</p>
    </details>
  );
}
