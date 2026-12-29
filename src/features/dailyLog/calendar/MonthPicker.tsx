import { useMonthPickerController } from "@/controllers/dailyLog/useMonthPickerController";
import { Button } from "@/shared/components/Button/Button";
import { Icon } from "@/shared/components/Icon/Icon";
import { useLanguage } from "@/shared/i18n/languageContext";
import type { Month } from "@/shared/lib/days";
import styles from "./MonthPicker.module.css";

interface MonthPickerProps {
  selected: Month;
  onPick: (month: Month) => void;
  onToday: () => void;
}

export function MonthPicker({ selected, onPick, onToday }: MonthPickerProps) {
  const picker = useMonthPickerController(selected);
  const { t } = useLanguage();

  return (
    <div className={styles.picker}>
      <Button variant="quiet" aria-label={t("log.picker.prevYear")} onClick={picker.showPreviousYear}>
        <Icon name="chevron_left" />
      </Button>
      <strong aria-live="polite">{picker.yearText}</strong>
      <Button variant="quiet" aria-label={t("log.picker.nextYear")} onClick={picker.showNextYear}>
        <Icon name="chevron_right" />
      </Button>
      {picker.months.map(({ month, name, isSelected }) => (
        <Button
          key={month}
          variant={isSelected ? "primary" : "secondary"}
          aria-pressed={isSelected}
          onClick={() => onPick(month)}
        >
          {name}
        </Button>
      ))}
      <div className={styles.today}>
        <Button variant="quiet" icon="today" onClick={onToday}>
          {t("log.picker.today")}
        </Button>
      </div>
    </div>
  );
}
