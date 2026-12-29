import type { RecordingSummary } from "@/models/dailyLog/RecordingSummary";
import { ProgressBar } from "@/shared/components/ProgressBar/ProgressBar";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./RecordingMeter.module.css";

/** How much of the month is recorded. */
export function RecordingMeter({ summary }: { summary: RecordingSummary }) {
  const { recorded, total } = summary;
  const { t } = useLanguage();
  const figures = [
    { key: "total", label: t("log.meter.total"), days: total },
    { key: "recorded", label: t("log.meter.recorded"), days: recorded },
    { key: "pending", label: t("log.meter.pending"), days: total - recorded },
  ];

  return (
    <div className={styles.meter}>
      <dl>
        {figures.map(({ key, label, days }) => (
          <div key={key} data-figure={key}>
            <dt>{label}</dt>
            <dd>
              {days}
              <small>{t("log.meter.days")}</small>
            </dd>
          </div>
        ))}
      </dl>
      <ProgressBar value={recorded} max={Math.max(total, 1)} label={t("log.meter.aria")} />
    </div>
  );
}
