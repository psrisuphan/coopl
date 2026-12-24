import { useEffect, useEffectEvent } from "react";

/** Calls `onReturn` each time the user comes back to this browser tab. */
export function useTabReturn(onReturn: () => void): void {
  const handleReturn = useEffectEvent(onReturn);

  useEffect(() => {
    function handleChange() {
      if (document.visibilityState === "visible") handleReturn();
    }
    document.addEventListener("visibilitychange", handleChange);
    return () => document.removeEventListener("visibilitychange", handleChange);
  }, []);
}
