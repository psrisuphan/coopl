import { useState } from "react";
import { documentCatalogService, submissionStore } from "@/containers/documents";
import { isFormId } from "@/models/documents/FormId";
import { deadlineHint, STAGES, STATUSES, submission } from "@/rules/documents/submissions";
import { ROUTES } from "@/shared/config/routes";
import { today } from "@/shared/lib/days";

const options = Object.entries(STATUSES).map(([value, label]) => ({ value, label }));

export function useDocumentHubController(ownerId?: string) {
  const documents = documentCatalogService.listDocuments();
  const [tracking, setTracking] = useState(() => Object.fromEntries(
    documents.map(({ id }) => [id, { ...submissionStore.load(id, ownerId), failed: false }]),
  ));
  const now = today();
  const rows = documents.map(document => {
    const { id } = document;
    const item = tracking[id]!;
    function update(status: string, deadline: string) {
      const next = submission(status, deadline);
      const failed = !submissionStore.save(id, next, ownerId);
      setTracking(old => ({ ...old, [id]: { ...next, failed } }));
    }
    return {
      ...document, ...item,
      to: isFormId(id) ? ROUTES.document(id) : ROUTES.logForm,
      hint: deadlineHint(item, now),
      overdue: item.deadline < now,
      changeStatus: (value: string) => update(value, item.deadline),
      changeDeadline: (value: string) => update(item.status, value),
    };
  });
  return {
    options,
    count: rows.length,
    submitted: rows.filter(row => row.status === "submitted").length,
    groups: STAGES.map(stage => ({ stage, rows: rows.filter(row => row.stage === stage) })),
  };
}
