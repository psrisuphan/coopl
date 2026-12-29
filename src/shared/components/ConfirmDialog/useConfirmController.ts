import { useRef, useState } from "react";
import type { ConfirmOptions } from "./confirmContext";

type Pending = ConfirmOptions & { resolve: (confirmed: boolean) => void };

export function useConfirmController() {
  const [pending, setPending] = useState<Pending | null>(null);
  const current = useRef<Pending | null>(null);

  function confirm(options: ConfirmOptions) {
    return new Promise<boolean>((resolve) => {
      current.current?.resolve(false);
      const next = { ...options, resolve };
      current.current = next;
      setPending(next);
    });
  }

  function settle(confirmed: boolean) {
    const request = current.current;
    current.current = null;
    setPending(null);
    request?.resolve(confirmed);
  }

  return {
    pending,
    confirm,
    accept: () => settle(true),
    cancel: () => settle(false),
  };
}
