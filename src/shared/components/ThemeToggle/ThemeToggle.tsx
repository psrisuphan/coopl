import type { IconName } from "@/shared/models/IconName";
import { useLanguage } from "@/shared/i18n/languageContext";
import { useTheme } from "@/shared/theme/themeContext";
import type { Theme } from "@/shared/theme/Theme";
import { Icon } from "../Icon/Icon";
import styles from "./ThemeToggle.module.css";

const OPTIONS: { value: Theme; icon: IconName; key: "theme.system" | "theme.light" | "theme.dark" }[] = [
  { value: "system", icon: "brightness_auto", key: "theme.system" },
  { value: "light", icon: "light_mode", key: "theme.light" },
  { value: "dark", icon: "dark_mode", key: "theme.dark" },
];

/** Switches the interface theme. The choice is remembered on this device. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();
  return (
    <div className={styles.group} role="group" aria-label={t("theme.label")}>
      {OPTIONS.map(({ value, icon, key }) => (
        <button
          key={value}
          type="button"
          className={styles.option}
          aria-label={t(key)}
          title={t(key)}
          aria-pressed={theme === value}
          onClick={() => setTheme(value)}
        >
          <Icon name={icon} />
        </button>
      ))}
    </div>
  );
}
