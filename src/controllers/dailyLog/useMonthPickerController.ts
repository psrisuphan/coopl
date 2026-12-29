import { useState } from "react";
import type { Month } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatYear, shortMonthNames } from "@/shared/lib/localDate";

/** State of the month picker: which year it shows. */
export function useMonthPickerController(selected: Month) {
  const { language } = useLanguage();
  const [year, setYear] = useState(() => Number(selected.slice(0, 4)));

  return {
    yearText: formatYear(year, language),
    showPreviousYear: () => setYear(year - 1),
    showNextYear: () => setYear(year + 1),
    months: shortMonthNames(language).map((name, index) => {
      const month: Month = `${year}-${String(index + 1).padStart(2, "0")}`;
      return { month, name, isSelected: month === selected };
    }),
  };
}
