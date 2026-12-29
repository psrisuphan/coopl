import { useEffect, useEffectEvent } from "react";
import { useTabReturn } from "./useTabReturn";

/** A null key means all keys may have changed (clear or suspended tab). */
export function useStorageChange(refresh: (key: string | null) => void) {
  const changed = useEffectEvent(refresh);
  useTabReturn(() => refresh(null));

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.storageArea === window.localStorage) changed(event.key);
    }
    function onShow(event: PageTransitionEvent) {
      if (event.persisted) changed(null);
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", onShow);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);
}
