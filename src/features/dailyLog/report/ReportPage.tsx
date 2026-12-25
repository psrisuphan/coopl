import { useReportController } from "@/controllers/dailyLog/useReportController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { Button } from "@/shared/components/Button/Button";
import { EmptyState } from "@/shared/components/EmptyState/EmptyState";
import { SelectField } from "@/shared/components/Field/SelectField";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { Panel } from "@/shared/components/Panel/Panel";
import { Tabs } from "@/shared/components/Tabs/Tabs";
import { ExportHero } from "../export/ExportHero";
import { EXPORT_TABS } from "../export/exportTabs";
import { MonthlyReport } from "./MonthlyReport";
import styles from "./ReportPage.module.css";

export function ReportPage({ owner, log }: { owner: LogOwner; log: DailyLog }) {
  const report = useReportController(owner, log.entries);

  return (
    <>
      <ExportHero />
      <PageBody>
        <Tabs label="รูปแบบการส่งออก" tabs={EXPORT_TABS} />
        <div data-no-print className={styles.controls}>
          <SelectField
            label="เลือกเดือน"
            value={report.month}
            options={report.monthOptions}
            onChange={report.setMonth}
          />
          <Button icon="print" disabled={report.rows.length === 0} onClick={report.print}>
            พิมพ์ / บันทึกเป็น PDF
          </Button>
        </div>
        <Panel>
          {report.rows.length > 0 ? (
            <MonthlyReport report={report} />
          ) : (
            <EmptyState
              icon="calendar_month"
              title={`ไม่มีบันทึกในเดือน${report.monthTitle}`}
              message="เลือกเดือนอื่น หรือเพิ่มบันทึกจากหน้าปฏิทิน"
            />
          )}
        </Panel>
      </PageBody>
    </>
  );
}
