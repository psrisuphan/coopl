import { useEffect, useState } from "react";
import { timeOfDay, today } from "@/shared/lib/days";
import { formatThaiDateWithWeekday } from "@/shared/lib/thaiDate";

const REFRESH_MS = 15_000;

/** The date and time in Thailand, kept up to date. */
export function useClockController() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  return { date: formatThaiDateWithWeekday(today(now)), time: `เวลา ${timeOfDay(now)} น.` };
}
