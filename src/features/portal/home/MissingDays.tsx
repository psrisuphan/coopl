import { Link } from "react-router";
import { useMissingDaysController } from "@/controllers/portal/useMissingDaysController";
import { ROUTES } from "@/shared/config/routes";
import type { Day } from "@/shared/lib/days";
import { formatShortThaiDate, formatThaiDateWithWeekday } from "@/shared/lib/thaiDate";
import styles from "./HomePage.module.css";

export function MissingDays({ days }: { days: Day[] }) {
  const { expanded, visible, canExpand, toggle } = useMissingDaysController(days);
  return (
    <nav className={styles.missing} aria-label="วันที่ยังไม่ได้บันทึก">
      <strong>ยังไม่ได้บันทึก {days.length} วัน</strong>
      {visible.map((day) => (
        <Link key={day} to={ROUTES.logDay(day)} aria-label={formatThaiDateWithWeekday(day)}>
          {formatShortThaiDate(day)}
        </Link>
      ))}
      {canExpand && (
        <button type="button" aria-expanded={expanded} onClick={toggle}>
          {expanded ? "แสดงน้อยลง" : "ดูทั้งหมด"}
        </button>
      )}
    </nav>
  );
}
