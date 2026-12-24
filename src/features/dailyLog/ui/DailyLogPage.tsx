import { useState } from "react";
import { Link } from "react-router";
import heroArt from "@/shared/assets/art/hero-daily-log.svg";
import { ROUTES } from "@/shared/config/routes";
import { today, type Day } from "@/shared/lib/days";
import { formatThaiDateRange } from "@/shared/lib/thaiDate";
import { Button } from "@/shared/ui/Button";
import { PageBody } from "@/shared/ui/PageBody";
import { PageHero } from "@/shared/ui/PageHero";
import { PageTitle } from "@/shared/ui/PageTitle";
import { RadioGroup } from "@/shared/ui/RadioGroup";
import { useCalendar, type CalendarView } from "../controllers/useCalendar";
import type { DailyLog } from "../controllers/useEntries";
import type { LogOwner } from "../domain/owner";
import { summarizeRecording } from "../domain/workdays";
import { CalendarWeeks } from "./CalendarWeeks";
import styles from "./DailyLogPage.module.css";
import { DayEditor } from "./DayEditor";
import { ProgressSummary } from "./ProgressSummary";
import { WithEntries } from "./WithEntries";

const TITLE = "บันทึกงานรายวัน";

const VIEW_OPTIONS: { value: CalendarView; label: string }[] = [
  { value: "month", label: "รายเดือน" },
  { value: "internship", label: "ทั้งช่วงฝึกงาน" },
];

export function DailyLogPage({ owner }: { owner: LogOwner }) {
  return (
    <>
      <PageTitle>{TITLE}</PageTitle>
      <WithEntries owner={owner}>{(log) => <DailyLogContent owner={owner} log={log} />}</WithEntries>
    </>
  );
}

function DailyLogContent({ owner, log }: { owner: LogOwner; log: DailyLog }) {
  const { period } = owner;
  const calendar = useCalendar(period);
  const [openDay, setOpenDay] = useState<Day | null>(null);
  const [message, setMessage] = useState("");
  const { recorded, total } = summarizeRecording(calendar.days, log.entries);

  function open(day: Day) {
    setMessage("");
    setOpenDay(day);
  }

  function finish(doneMessage: string) {
    setMessage(doneMessage);
    setOpenDay(null);
  }

  return (
    <>
      <PageHero
        title={TITLE}
        description={`ช่วงฝึกงาน ${formatThaiDateRange(period.start, period.end)}`}
        art={heroArt}
        tone="blue"
      >
        <ProgressSummary period={period} entries={log.entries} />
      </PageHero>
      <PageBody>
        <div className={styles.toolbar}>
          <h2>{calendar.title}</h2>
          {calendar.view === "month" && (
            <div className={styles.group}>
              <Button variant="outlined" onClick={calendar.showPreviousMonth}>
                เดือนก่อน
              </Button>
              <Button variant="outlined" onClick={calendar.showCurrentMonth}>
                เดือนนี้
              </Button>
              <Button variant="outlined" onClick={calendar.showNextMonth}>
                เดือนถัดไป
              </Button>
            </div>
          )}
          <Button onClick={() => open(today())}>บันทึกวันนี้</Button>
        </div>
        <div className={styles.toolbar}>
          <p>
            บันทึกแล้ว {recorded} จาก {total} วันทำงาน · ยังไม่บันทึก {total - recorded} วัน
          </p>
          <RadioGroup
            label="มุมมอง"
            value={calendar.view}
            options={VIEW_OPTIONS}
            onChange={calendar.setView}
          />
        </div>
        <p role="status" className={styles.message}>
          {message}
        </p>
        <CalendarWeeks {...calendar} entries={log.entries} onOpen={open} />
        <p className={styles.links}>
          <Link to={ROUTES.logExport}>ส่งออก CSV / Excel</Link>
          <Link to={ROUTES.logReport}>รายงานรายเดือน</Link>
        </p>
      </PageBody>
      {openDay && (
        <DayEditor
          key={openDay}
          day={openDay}
          log={log}
          onClose={() => setOpenDay(null)}
          onDone={finish}
        />
      )}
    </>
  );
}
