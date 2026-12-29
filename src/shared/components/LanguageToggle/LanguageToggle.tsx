import { useLanguage } from "@/shared/i18n/languageContext";
import type { Language } from "@/shared/i18n/Language";
import styles from "./LanguageToggle.module.css";

const OPTIONS: { value: Language; key: "language.th" | "language.en" }[] = [
  { value: "th", key: "language.th" },
  { value: "en", key: "language.en" },
];

/** Switches the interface language. The choice is remembered on this device. */
export function LanguageToggle() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <div className={styles.group} role="group" aria-label={t("language.label")}>
      {OPTIONS.map(({ value, key }) => (
        <button
          key={value}
          type="button"
          lang={value}
          className={styles.option}
          aria-pressed={language === value}
          onClick={() => setLanguage(value)}
        >
          {t(key)}
        </button>
      ))}
    </div>
  );
}
