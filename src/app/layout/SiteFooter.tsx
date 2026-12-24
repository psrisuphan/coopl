import styles from "./SiteFooter.module.css";
import { useClockController } from "./useClockController";

const AUTHOR_URL = "https://github.com/psrisuphan";

/** The blue bar at the bottom of the window. */
export function SiteFooter() {
  const { date, time } = useClockController();

  return (
    <footer data-no-print className={styles.footer}>
      <p>
        ระบบจัดการเอกสารการฝึกงาน/สหกิจศึกษา
        <span className={styles.extra}> · ไม่ใช่ระบบทางการของสถานศึกษาหรือสถานประกอบการ</span>
      </p>
      <p>
        <span className={styles.extra}>
          {date} {time} ·{" "}
        </span>
        <a href={AUTHOR_URL} target="_blank" rel="noreferrer">
          สร้างโดย psrisuphan
        </a>
      </p>
    </footer>
  );
}
