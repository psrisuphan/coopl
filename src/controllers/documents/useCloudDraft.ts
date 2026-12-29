import { useEffect, useState, useSyncExternalStore } from "react";
import { draftSyncFor } from "@/containers/documents";
import type { PdfFormId } from "@/models/documents/FormId";
import { useTabReturn } from "@/shared/hooks/useTabReturn";

const idle = () => undefined;
const subscribe = () => idle;

/** The editor is keyed by account and form, including the PT-02 export. */
export function useCloudDraft(id: PdfFormId, user?: string) {
  const [sync] = useState(() => user ? draftSyncFor(user, id) : undefined);
  const remote = useSyncExternalStore(sync?.subscribe ?? subscribe, sync?.snapshot ?? idle);
  useTabReturn(() => { void sync?.refresh(); });
  useEffect(() => {
    if (!sync) return;
    void sync.refresh();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void sync.refresh();
    }, 60_000);
    const flush = () => { void sync.flush(); };
    window.addEventListener("pagehide", flush);
    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", flush);
      if (sync.snapshot().phase === "saving") flush();
    };
  }, [sync]);
  return { sync, remote };
}
