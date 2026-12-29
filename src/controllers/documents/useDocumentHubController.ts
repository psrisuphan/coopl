import { useEffect, useRef, useState } from "react";
import { documentCatalogService, submissionStore } from "@/containers/documents";
import { isFormId } from "@/models/documents/FormId";
import { deadlineHint, STAGES, STATUSES, submission, type Submission } from "@/rules/documents/submissions";
import { ROUTES } from "@/shared/config/routes";
import { useStorageChange } from "@/shared/hooks/useStorageChange";
import { today } from "@/shared/lib/days";

const options = Object.entries(STATUSES).map(([value, label]) => ({ value, label }));

export function useDocumentHubController(ownerId?: string) {
  const documents = documentCatalogService.listDocuments();
  const [tracking, setTracking] = useState(() => Object.fromEntries(
    documents.map(({ id }) => [id, { ...submissionStore.load(id, ownerId), failed: false }]),
  ));
  const pending = useRef(new Map<string, Partial<Submission>>());

  useStorageChange(key => {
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
    const refresh = () => setNow(today());
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const rows = documents.map(document => {
    const { id } = document;
    const item = tracking[id]!;
    async function update(patch: Partial<Submission>) {
      pending.current.set(id, patch);
      setTracking(old => ({ ...old, [id]: { ...old[id]!, ...patch } }));
      const saved = await submissionStore.update(id, patch, ownerId);
      if (pending.current.get(id) !== patch) return;
      pending.current.delete(id);
      setTracking(old => ({
        ...old, [id]: { ...(saved ?? old[id]!), failed: !saved },
      }));
    }
    return {
      ...document, ...item,
      to: isFormId(id) ? ROUTES.document(id) : ROUTES.logForm,
      hint: deadlineHint(item, now),
      overdue: item.deadline < now,
      changeStatus: (value: string) => update({ status: submission(value).status }),
      changeDeadline: (value: string) => update({ deadline: submission(undefined, value).deadline }),
    };
  });
  return {
    options, rows,
    count: rows.length,
    submitted: rows.filter(row => row.status === "submitted").length,
    groups: STAGES.map(stage => ({ stage, rows: rows.filter(row => row.stage === stage) })),
  };
}
