import { useCallback, useEffect, useRef, useState } from "react";
import { documentCatalogService, submissionStore, submissionSync } from "@/containers/documents";
import { isFormId } from "@/models/documents/FormId";
import { documentTitle, stageLabel } from "@/rules/documents/localize";
import { deadlineHint, STAGES, STATUSES, statusLabel, submission, type Submission } from "@/rules/documents/submissions";
import { ROUTES } from "@/shared/config/routes";
import { useStorageChange } from "@/shared/hooks/useStorageChange";
import { useLanguage } from "@/shared/i18n/languageContext";
import { today } from "@/shared/lib/days";

export function useDocumentHubController(ownerId?: string) {
  const { language } = useLanguage();
  const options = Object.keys(STATUSES).map((value) => ({
    value,
    label: statusLabel(value as Submission["status"], language),
  }));
  const documents = documentCatalogService.listDocuments();
  const [tracking, setTracking] = useState(() => Object.fromEntries(
    documents.map(({ id }) => [id, { ...submissionStore.load(id, ownerId), failed: false }]),
  ));
  const pending = useRef(new Map<string, Partial<Submission>>());
  const inFlight = useRef(new Set<string>());

  const [syncFailed, setSyncFailed] = useState(false);
  const [saving, setSaving] = useState(0);
  const refreshing = useRef(false);
  const refreshAccount = useCallback(async () => {
    if (!ownerId || refreshing.current) return;
    refreshing.current = true;
    try {
      const data = await submissionSync.refresh(ownerId, documents.map(doc => doc.id));
      const fresh = Object.fromEntries(documents
        .filter(doc => !pending.current.has(doc.id))
        .map(({ id }) => [id, { ...(data[id] ?? submission()), failed: false }]));
      setTracking(old => ({ ...old, ...fresh }));
      setSyncFailed(false);
    } catch {
      setSyncFailed(true);
    } finally {
      refreshing.current = false;
    }
  }, [ownerId, documents]);

  useStorageChange(key => {
    if (ownerId && key === null) {
      void refreshAccount();
      return;
    }
    const changes = documents.filter(({ id }) => !pending.current.has(id)
      && !(key === null && tracking[id]?.failed)
      && (key === null || key === submissionStore.key(id, ownerId)));
    if (!changes.length) return;
    const fresh = Object.fromEntries(changes.map(({ id }) =>
      [id, { ...submissionStore.load(id, ownerId), failed: false }]));
    setTracking(old => ({ ...old, ...fresh }));
  });

  const [now, setNow] = useState(() => today());
  useEffect(() => {
    // The tracker and reminders may stay open across midnight in Bangkok.
    const refresh = () => {
      setNow(today());
      if (document.visibilityState === "visible") void refreshAccount();
    };
    void refreshAccount();
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [refreshAccount]);
  const rows = documents.map(document => {
    const { id } = document;
    const item = tracking[id]!;
    async function update(patch: Partial<Submission>) {
      pending.current.set(id, { ...pending.current.get(id), ...patch });
      setTracking(old => ({ ...old, [id]: { ...old[id]!, ...patch, failed: false } }));
      if (inFlight.current.has(id)) return;
      inFlight.current.add(id);
      setSaving(count => count + 1);
      // Edits made during a request are sent next, without resending saved fields.
      let saved: Submission | undefined;
      while (pending.current.has(id)) {
        const edits = pending.current.get(id)!;
        pending.current.set(id, {});
        saved = ownerId
          ? await submissionSync.update(ownerId, id, edits).catch(() => undefined)
          : await submissionStore.update(id, edits);
        const queued = pending.current.get(id)!;
        if (!saved) {
          pending.current.set(id, { ...edits, ...queued });
          break;
        }
        if (!Object.keys(queued).length) pending.current.delete(id);
      }
      inFlight.current.delete(id);
      setSaving(count => count - 1);
      setTracking(old => ({
        ...old, [id]: { ...(saved ?? old[id]!), failed: !saved },
      }));
    }
    return {
      ...document, ...item,
      title: documentTitle(document, language),
      to: isFormId(id) ? ROUTES.document(id) : ROUTES.logForm,
      hint: deadlineHint(item, now, language),
      overdue: item.deadline < now,
      retry: () => update({}),
      changeStatus: (value: string) => update({ status: submission(value).status }),
      changeDeadline: (value: string) => update({ deadline: submission(undefined, value).deadline }),
    };
  });
  return {
    options, rows, syncFailed, refreshAccount, saving: saving > 0,
    count: rows.length,
    submitted: rows.filter(row => row.status === "submitted").length,
    groups: STAGES.map(stage => ({
      stage: stageLabel(stage, language), rows: rows.filter(row => row.stage === stage),
    })),
  };
}
