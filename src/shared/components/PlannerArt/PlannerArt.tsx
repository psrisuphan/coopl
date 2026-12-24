import plant from "@/shared/assets/art/welcome-plant.svg";
import { monthOf, today } from "@/shared/lib/days";
import { formatShortThaiDate, formatThaiMonth, SHORT_WEEKDAY_NAMES } from "@/shared/lib/thaiDate";
import { Icon } from "../Icon/Icon";
import styles from "./PlannerArt.module.css";
import { plannerDays } from "./plannerDays";

interface PlannerArtProps {
  size: "small" | "large";
}

/** A decorative desk calendar that shows this month. */
export function PlannerArt({ size }: PlannerArtProps) {
  const [month, year] = formatThaiMonth(monthOf(today())).split(" ");

  return (
    <div className={styles.art} data-size={size} data-tone="green" aria-hidden="true">
      <span className={styles.ring} />
      <span className={styles.sun} />
      <img src={plant} alt="" className={styles.plant} />
      <span className={styles.sheet} />
      <div className={styles.calendar}>
        <header className={styles.header}>
          <span>
            <strong>{month}</strong>
            <small>{year}</small>
          </span>
          <span className={styles.badge}>
            <Icon name="calendar_month" />
          </span>
        </header>
        <div className={styles.grid}>
          {SHORT_WEEKDAY_NAMES.map((name) => (
            <span key={name} className={styles.weekday}>
              {name.replace(".", "")}
            </span>
          ))}
          {plannerDays().map(({ day, number, look }) => (
            <span
              key={day}
              className={styles.day}
              data-look={look}
              style={{ animationDelay: `${0.6 + number * 0.05}s` }}
            >
              {number}
            </span>
          ))}
        </div>
      </div>
      <span className={styles.check}>
        <Icon name="check" />
      </span>
      <span className={styles.note}>{formatShortThaiDate(today())}</span>
    </div>
  );
}
