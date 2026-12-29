import styles from "./DownloadReview.module.css";

/** Advisory only. A student can download a partial form for someone else to finish. */
export function DownloadReview({ reminders }: { reminders: string[] }) {
  if (!reminders.length) return null;
  return (
    <details className={styles.review}>
      <summary>ตรวจอีกนิดก่อนดาวน์โหลด ({reminders.length})</summary>
      <ul>{reminders.map(label => <li key={label}>{label}</li>)}</ul>
      <p>เว้นว่างไว้แล้วดาวน์โหลดได้</p>
    </details>
  );
}
