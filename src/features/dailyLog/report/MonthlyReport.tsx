import type { ReportController } from "@/controllers/dailyLog/useReportController";
import tableStyles from "../EntryTable.module.css";
import styles from "./MonthlyReport.module.css";

/** The report itself. This is all that is printed. */
export function MonthlyReport({ report }: { report: ReportController }) {
  return (
    <article className={styles.report}>
      <header>
        <p className={styles.kicker}>COOP DAILY LOG</p>
        <h1>รายงานบันทึกประจำเดือน</h1>
        <p className={styles.month}>{report.monthTitle}</p>
        <p className={styles.facts}>
          <span>ผู้บันทึก <strong>{report.ownerName}</strong></span>
          <span>ออกรายงานเมื่อ <strong>{report.createdOn}</strong></span>
        </p>
      </header>

      <h2>สรุปเดือนนี้</h2>
      <ul className={styles.totals}>
        <li>
          <strong>{report.recordedDays}</strong> วันที่มีบันทึก
        </li>
        {report.statusCounts.map(({ status, label, count }) => (
          <li key={status} data-status={status}>
            <strong>{count}</strong> {label}
          </li>
        ))}
      </ul>

      <h2>รายละเอียดรายวัน</h2>
      <div className={styles.scroll}>
        <table className={tableStyles.entries}>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">วันที่</th>
              <th scope="col">สถานะ</th>
              <th scope="col">รายละเอียด</th>
            </tr>
          </thead>
          <tbody>
            {report.rows.map(({ day, date, status, statusLabel, note }, index) => (
              <tr key={day}>
                <td data-label="#">{index + 1}</td>
                <td data-label="วันที่">{date}</td>
                <td data-label="สถานะ" className={styles.status} data-status={status}>
                  {statusLabel}
                </td>
                <td data-label="รายละเอียด" className={styles.note}>{note || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
