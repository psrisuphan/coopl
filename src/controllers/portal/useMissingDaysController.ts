import { useState } from "react";
import type { Day } from "@/shared/lib/days";

const PREVIEW_COUNT = 3;

export function useMissingDaysController(days: Day[]) {
  const [expanded, setExpanded] = useState(false);
  return {
    expanded,
    visible: expanded ? days : days.slice(0, PREVIEW_COUNT),
    canExpand: days.length > PREVIEW_COUNT,
    toggle: () => setExpanded((current) => !current),
  };
}
