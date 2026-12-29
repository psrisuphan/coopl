import { Link } from "react-router";
import { useMissingDaysController } from "@/controllers/portal/useMissingDaysController";
import { ROUTES } from "@/shared/config/routes";
import type { Day } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatDateWithWeekday, formatShortDate } from "@/shared/lib/localDate";
import styles from "./HomePage.module.css";

export function MissingDays({ days }: { days: Day[] }) {
  const { expanded, visible, canExpand, toggle } = useMissingDaysController(days);
  const { language, t } = useLanguage();
  return (
    <nav className={styles.missing} aria-label={t("home.missing.aria")}>
      <strong>{t("home.missing.title", { count: days.length })}</strong>
      {visible.map((day) => (
        <Link key={day} to={ROUTES.logDay(day)} aria-label={formatDateWithWeekday(day, language)}>
          {formatShortDate(day, language)}
        </Link>
      ))}
      {canExpand && (
        <button type="button" aria-expanded={expanded} onClick={toggle}>
          {expanded ? t("home.missing.less") : t("home.missing.all")}
        </button>
      )}
    </nav>
  );
}
