import type { CalendarController } from "@/controllers/dailyLog/useCalendarController";
import type { CalendarView } from "@/models/dailyLog/CalendarView";
import { Button } from "@/shared/components/Button/Button";
import { Popover } from "@/shared/components/Popover/Popover";
import { SegmentedControl } from "@/shared/components/SegmentedControl/SegmentedControl";
import type { Option } from "@/shared/models/Option";
import styles from "./CalendarToolbar.module.css";
import { MonthPicker } from "./MonthPicker";
import { RecordingMeter } from "./RecordingMeter";
import { StatusCounts } from "./StatusCounts";

const VIEW_OPTIONS: Option<CalendarView>[] = [
  { value: "month", label: "เดือน" },
  { value: "internship", label: "สัปดาห์" },
];

/** What the calendar shows, how much is recorded, and the main action. */
export function CalendarToolbar({ calendar }: { calendar: CalendarController }) {
  const isMonth = calendar.view === "month";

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
        บันทึกวันนี้
      </Button>
      {isMonth ? (
        <RecordingMeter summary={calendar.recording} />
      ) : (
        <StatusCounts counts={calendar.statusCounts} />
      )}
      <SegmentedControl
        label="มุมมอง"
        value={calendar.view}
        options={VIEW_OPTIONS}
        onChange={calendar.setView}
      />
    </div>
  );
}
