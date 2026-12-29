import { LanguageToggle } from "../LanguageToggle/LanguageToggle";
import { ThemeToggle } from "../ThemeToggle/ThemeToggle";
import styles from "./PreferenceToggles.module.css";

interface PreferenceTogglesProps {
  className?: string;
}

/** The language and theme switches. Language sits left, theme right. */
export function PreferenceToggles({ className }: PreferenceTogglesProps = {}) {
  return (
    <div className={`${styles.toggles} ${className ?? ""}`}>
      <LanguageToggle />
      <ThemeToggle />
    </div>
  );
}
