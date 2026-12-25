import type { ReportController } from "@/controllers/dailyLog/useReportController";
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
          ผู้บันทึก <strong>{report.ownerName}</strong>
          ออกรายงานเมื่อ <strong>{report.createdOn}</strong>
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
        <table>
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
                <td>{index + 1}</td>
                <td>{date}</td>
                <td className={styles.status} data-status={status}>
                  {statusLabel}
                </td>
                <td className={styles.note}>{note || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </article>
  );
}
