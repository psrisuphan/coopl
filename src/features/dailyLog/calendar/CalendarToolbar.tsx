import type { CalendarController } from "@/controllers/dailyLog/useCalendarController";
import type { CalendarView } from "@/models/dailyLog/CalendarView";
import { Button } from "@/shared/components/Button/Button";
import { Popover } from "@/shared/components/Popover/Popover";
import { SegmentedControl } from "@/shared/components/SegmentedControl/SegmentedControl";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./CalendarToolbar.module.css";
import { MonthPicker } from "./MonthPicker";
import { RecordingMeter } from "./RecordingMeter";
import { StatusCounts } from "./StatusCounts";

/** What the calendar shows, how much is recorded, and the main action. */
export function CalendarToolbar({ calendar }: { calendar: CalendarController }) {
  const { t } = useLanguage();
  const isMonth = calendar.view === "month";
  const viewOptions: { value: CalendarView; label: string }[] = [
    { value: "month", label: t("log.view.month") },
    { value: "internship", label: t("log.view.internship") },
  ];

  return (
    <div className={styles.toolbar}>
      {isMonth ? (
        <Popover title={calendar.title}>
          {(close) => (
            <MonthPicker
              selected={calendar.month}
              onPick={(month) => {
                calendar.setMonth(month);
                close();
              }}
              onToday={() => {
                calendar.showToday();
                close();
              }}
            />
          )}
        </Popover>
      ) : (
        <h2 className={styles.title}>
          {calendar.title}
          <span>{calendar.subtitle}</span>
        </h2>
      )}
      <Button icon="edit_calendar" onClick={calendar.openToday}>
        {t("log.today")}
      </Button>
      {isMonth ? (
        <RecordingMeter summary={calendar.recording} />
      ) : (
        <StatusCounts counts={calendar.statusCounts} />
      )}
      <SegmentedControl
        label={t("log.view.label")}
        value={calendar.view}
        options={viewOptions}
        onChange={calendar.setView}
      />
    </div>
  );
}
