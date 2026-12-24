import { formatThaiDateWithWeekday } from "@/shared/lib/thaiDate";
import { STATUS_LABELS, type Entry } from "../domain/entry";
import styles from "./EntryTable.module.css";

export function EntryTable({ entries }: { entries: Entry[] }) {
  return (
    <div className={styles.scroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">วันที่</th>
            <th scope="col">สถานะ</th>
            <th scope="col">รายละเอียด</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ day, status, note }) => (
            <tr key={day}>
              <td className={styles.date}>{formatThaiDateWithWeekday(day)}</td>
              <td className={styles.status} data-status={status}>
                {STATUS_LABELS[status]}
              </td>
              <td className={styles.note}>{note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
