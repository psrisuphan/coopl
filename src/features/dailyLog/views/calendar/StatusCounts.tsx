import type { StatusCount } from "@/models/dailyLog/StatusCount";
import styles from "./StatusCounts.module.css";

/** How many days are recorded with each status. */
export function StatusCounts({ counts }: { counts: StatusCount[] }) {
  return (
    <ul className={styles.counts}>
      {counts.map(({ status, label, count }) => (
        <li key={status} data-status={status}>
          {label} <strong>{count}</strong>
        </li>
      ))}
    </ul>
  );
}
