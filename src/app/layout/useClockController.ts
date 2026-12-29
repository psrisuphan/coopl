import { useEffect, useState } from "react";
import { useLanguage } from "@/shared/i18n/languageContext";
import { timeOfDay, today } from "@/shared/lib/days";
import { formatDateWithWeekday } from "@/shared/lib/localDate";

const REFRESH_MS = 15_000;

/** The date and time in Thailand, kept up to date. */
export function useClockController() {
  const [now, setNow] = useState(() => new Date());
  const { language, t } = useLanguage();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  return {
    date: formatDateWithWeekday(today(), language),
    time: t("clock.time", { time: timeOfDay(now) }),
  };
}
