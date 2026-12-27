import { useSyncExternalStore } from "react";

// Include wide phones in landscape without hiding desktop navigation in short windows.
const compact = window.matchMedia(
  "(max-width: 56rem), (max-height: 32rem) and (pointer: coarse)",
);

function subscribe(onChange: () => void) {
  compact.addEventListener("change", onChange);
  return () => compact.removeEventListener("change", onChange);
}

export function useMobileLayout() {
  return useSyncExternalStore(subscribe, () => compact.matches);
}
