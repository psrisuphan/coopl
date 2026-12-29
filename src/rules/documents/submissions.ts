import { STATUSES, type Submission } from "@/models/documents/Submission";
import type { Language } from "@/shared/i18n/Language";
import type { MessageKey } from "@/shared/i18n/messages/th";
import { translate } from "@/shared/i18n/translate";
import { daysApart } from "@/shared/lib/days";

export const STAGES = ["ก่อนเริ่มฝึกงาน", "เริ่มฝึกงาน", "ระหว่างฝึกงาน", "สิ้นสุดการฝึกงาน"];
export { STATUSES, type Submission };

const STATUS_KEYS: Record<Submission["status"], MessageKey> = {
  pending: "docs.status.pending",
  editing: "docs.status.editing",
  signature: "docs.status.signature",
  submitted: "docs.status.submitted",
};

/** Status name for the interface, while stored values stay unchanged. */
export function statusLabel(status: Submission["status"], language: Language = "th"): string {
  return translate(language, STATUS_KEYS[status]);
}

export function submission(status?: string, deadline?: string): Submission {
  const valid = deadline && /^\d{4}-\d{2}-\d{2}$/.test(deadline)
    && Number.isFinite(Date.parse(deadline)) && new Date(deadline).toISOString().startsWith(deadline);
  return {
    status: status && Object.hasOwn(STATUSES, status) ? status as Submission["status"] : "pending",
    deadline: valid ? deadline : "",
  };
}

export function deadlineHint({ deadline, status }: Submission, today: string, language: Language = "th") {
  if (!deadline || status === "submitted") return;
  const days = daysApart(today, deadline);
  if (days < 0) {
    return translate(language, -days === 1 ? "docs.deadline.overdueOne" : "docs.deadline.overdue", { days: -days });
  }
  if (!days) return translate(language, "docs.deadline.today");
  if (days <= 7) {
    return translate(language, days === 1 ? "docs.deadline.inOne" : "docs.deadline.inDays", { days });
  }
}

/** Only rows with a tracker warning need space on the home page. */
export function upcomingDeadlines<T extends { deadline: string; hint?: string; code: string }>(rows: T[]) {
  return rows.filter(row => row.hint)
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.code.localeCompare(b.code));
}
