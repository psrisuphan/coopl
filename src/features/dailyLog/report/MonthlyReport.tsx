import type { ReportController } from "@/controllers/dailyLog/useReportController";
import { useLanguage } from "@/shared/i18n/languageContext";
import tableStyles from "../EntryTable.module.css";
import styles from "./MonthlyReport.module.css";

/** The report itself. This is all that is printed. */
export function MonthlyReport({ report }: { report: ReportController }) {
  const { t } = useLanguage();
  return (
    <article className={styles.report}>
      <header>
        <p className={styles.kicker}>COOP DAILY LOG</p>
        <h1>{t("log.report.title")}</h1>
        <p className={styles.month}>{report.monthTitle}</p>
        <p className={styles.facts}>
          <span>{t("log.report.by")} <strong>{report.ownerName}</strong></span>
          <span>{t("log.report.created")} <strong>{report.createdOn}</strong></span>
        </p>
      </header>

      <h2>{t("log.report.monthSummary")}</h2>
      <ul className={styles.totals}>
        <li>
          {t("log.report.recordedDays", { count: report.recordedDays })}
        </li>
        {report.statusCounts.map(({ status, label, count }) => (
          <li key={status} data-status={status}>
            <strong>{count}</strong> {label}
          </li>
        ))}
      </ul>

      <h2>{t("log.report.daily")}</h2>
      <div className={styles.scroll}>
        <table className={tableStyles.entries}>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">{t("log.report.date")}</th>
              <th scope="col">{t("log.report.status")}</th>
              <th scope="col">{t("log.report.details")}</th>
            </tr>
          </thead>
          <tbody>
            {report.rows.map(({ day, date, status, statusLabel, note }, index) => (
              <tr key={day}>
                <td data-label="#">{index + 1}</td>
                <td data-label={t("log.report.date")}>{date}</td>
                <td data-label={t("log.report.status")} className={styles.status} data-status={status}>
                  {statusLabel}
                </td>
                <td data-label={t("log.report.details")} className={styles.note}>{note || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
