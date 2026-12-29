import { useEffect, useRef, useState } from "react";

/** How long the numbers stay after a click, including the longest stagger. */
const BURST_DURATION_MS = 2400;
/** A burst only happens after this many clicks … */
const CLICKS_NEEDED = 5;
/** … made within this time window. */
const CLICK_WINDOW_MS = 10_000;

/** A short burst of floating 6s and 7s after five quick clicks on the cat. */
export function useCatEasterEgg() {
  const [burst, setBurst] = useState(0);
  const timerRef = useRef<number | undefined>(undefined);
  const clicksRef = useRef<number[]>([]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  function onCatClick() {
    const now = Date.now();
    const recent = clicksRef.current.filter((time) => now - time < CLICK_WINDOW_MS);
    recent.push(now);

    if (recent.length < CLICKS_NEEDED) {
      clicksRef.current = recent;
      return;
    }

    clicksRef.current = [];
    window.clearTimeout(timerRef.current);
    setBurst((count) => count + 1);
    timerRef.current = window.setTimeout(() => setBurst(0), BURST_DURATION_MS);
  }

  return { burst, onCatClick };
}
