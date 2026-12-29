import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./SiteFooter.module.css";
import { useClockController } from "./useClockController";

const AUTHOR_URL = "https://github.com/psrisuphan";

/** The desktop bar at the bottom of the window. */
export function SiteFooter() {
  const { date, time } = useClockController();
  const { t } = useLanguage();

  return (
    <footer data-no-print className={styles.footer}>
      <p>
        {t("footer.tagline")}
        <span className={styles.extra}>{t("footer.disclaimer")}</span>
      </p>
      <p>
        <span className={styles.extra}>
          {date} {time} ·{" "}
        </span>
        <a href={AUTHOR_URL} target="_blank" rel="noreferrer">
          {t("footer.by")}
        </a>
      </p>
    </footer>
  );
}
