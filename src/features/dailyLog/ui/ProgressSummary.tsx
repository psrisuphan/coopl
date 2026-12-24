import { today } from "@/shared/lib/days";
import { STATUS_LABELS, type EntryMap } from "../domain/entry";
import { measureProgress, type InternshipPeriod } from "../domain/internship";
import styles from "./ProgressSummary.module.css";

interface ProgressSummaryProps {
  period: InternshipPeriod;
  entries: EntryMap;
}

const PHASE_NOTES = {
  before: "ยังไม่ถึงช่วงฝึกงาน",
  active: "วันนี้ยังไม่ได้บันทึก",
  after: "วันนี้อยู่นอกช่วงฝึกงาน",
};

/** How far the internship has come, and whether today is recorded. */
export function ProgressSummary({ period, entries }: ProgressSummaryProps) {
  const progress = measureProgress(period, entries, today());
  const todayEntry = entries.get(today());
  const stats = [
    {
      label: "สัปดาห์",
      value: progress.phase === "active" ? `${progress.week}/${progress.totalWeeks}` : "—",
    },
    { label: "บันทึกแล้ว", value: progress.recordedDays },
    { label: "วันทำงาน", value: `${progress.elapsedWorkdays}/${progress.totalWorkdays}` },
  ];

  return (
    <div className={styles.summary}>
      <dl className={styles.stats}>
        {stats.map(({ label, value }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <label className={styles.progress}>
        ผ่านไป {progress.elapsedPercent}%
        <progress value={progress.elapsedPercent} max={100} />
      </label>
      <p>
        {todayEntry
          ? `วันนี้บันทึกแล้ว · ${STATUS_LABELS[todayEntry.status]}`
          : PHASE_NOTES[progress.phase]}
      </p>
    </div>
  );
}
