import { daysApart } from "@/shared/lib/days";

export const STAGES = ["ก่อนเริ่มฝึกงาน", "เริ่มฝึกงาน", "ระหว่างฝึกงาน", "สิ้นสุดการฝึกงาน"];
export const STATUSES = {
  pending: "ยังไม่ได้กรอก",
  editing: "กำลังกรอก",
  signature: "รอลงนาม",
  submitted: "ส่งแล้ว",
};

export interface Submission {
  status: keyof typeof STATUSES;
  deadline: string;
}

export function submission(status?: string, deadline?: string): Submission {
  const valid = deadline && /^\d{4}-\d{2}-\d{2}$/.test(deadline)
    && Number.isFinite(Date.parse(deadline)) && new Date(deadline).toISOString().startsWith(deadline);
  return {
    status: status && Object.hasOwn(STATUSES, status) ? status as Submission["status"] : "pending",
    deadline: valid ? deadline : "",
  };
}

export function deadlineHint({ deadline, status }: Submission, today: string) {
  if (!deadline || status === "submitted") return;
  const days = daysApart(today, deadline);
  if (days < 0) return `เกินกำหนด ${-days} วัน`;
  if (!days) return "ครบกำหนดวันนี้";
  if (days <= 7) return `อีก ${days} วัน`;
}

/** Only rows with a tracker warning need space on the home page. */
export function upcomingDeadlines<T extends { deadline: string; hint?: string; code: string }>(rows: T[]) {
  return rows.filter(row => row.hint)
    .sort((a, b) => a.deadline.localeCompare(b.deadline) || a.code.localeCompare(b.code));
}
