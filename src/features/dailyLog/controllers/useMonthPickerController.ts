import { useState } from "react";
import type { Month } from "@/shared/lib/days";
import { SHORT_MONTH_NAMES, toBuddhistYear } from "@/shared/lib/thaiDate";

/** State of the month picker: which year it shows. */
export function useMonthPickerController(selected: Month) {
  const [year, setYear] = useState(() => Number(selected.slice(0, 4)));

  return {
    yearText: `พ.ศ. ${toBuddhistYear(year)}`,
    showPreviousYear: () => setYear(year - 1),
    showNextYear: () => setYear(year + 1),
    months: SHORT_MONTH_NAMES.map((name, index) => {
      const month: Month = `${year}-${String(index + 1).padStart(2, "0")}`;
      return { month, name, isSelected: month === selected };
    }),
  };
}
