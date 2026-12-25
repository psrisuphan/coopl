import type { RecordingSummary } from "@/models/dailyLog/RecordingSummary";
import { ProgressBar } from "@/shared/components/ProgressBar/ProgressBar";
import styles from "./RecordingMeter.module.css";

/** How much of the month is recorded. */
export function RecordingMeter({ summary }: { summary: RecordingSummary }) {
  const { recorded, total } = summary;
  const figures = [
    { key: "total", label: "วันทำงานทั้งหมด", days: total },
    { key: "recorded", label: "บันทึกแล้ว", days: recorded },
    { key: "pending", label: "ยังไม่บันทึก", days: total - recorded },
  ];

  return (
    <div className={styles.meter}>
      <dl>
        {figures.map(({ key, label, days }) => (
          <div key={key} data-figure={key}>
            <dt>{label}</dt>
            <dd>
              {days}
              <small>วัน</small>
            </dd>
          </div>
        ))}
      </dl>
      <ProgressBar value={recorded} max={Math.max(total, 1)} label="ความคืบหน้าการบันทึก" />
    </div>
  );
}
