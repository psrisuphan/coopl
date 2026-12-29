import { useReportController } from "@/controllers/dailyLog/useReportController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { Button } from "@/shared/components/Button/Button";
import { EmptyState } from "@/shared/components/EmptyState/EmptyState";
import { SelectField } from "@/shared/components/Field/SelectField";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { Panel } from "@/shared/components/Panel/Panel";
import { Tabs } from "@/shared/components/Tabs/Tabs";
import { useLanguage } from "@/shared/i18n/languageContext";
import { ExportHero } from "../export/ExportHero";
import { exportTabs } from "../export/exportTabs";
import { MonthlyReport } from "./MonthlyReport";
import styles from "./ReportPage.module.css";

export function ReportPage({ owner, log }: { owner: LogOwner; log: DailyLog }) {
  const report = useReportController(owner, log.entries);
  const { t } = useLanguage();

  return (
    <>
      <ExportHero />
      <PageBody>
        <Tabs label={t("log.export.tabsLabel")} tabs={exportTabs(t)} />
        <div data-no-print className={styles.controls}>
          <SelectField
            label={t("log.report.chooseMonth")}
            value={report.month}
            options={report.monthOptions}
            onChange={report.setMonth}
          />
          <Button icon="print" disabled={report.rows.length === 0} onClick={report.print}>
            {t("log.report.print")}
          </Button>
        </div>
        <Panel>
          {report.rows.length > 0 ? (
            <MonthlyReport report={report} />
          ) : (
            <EmptyState
              icon="calendar_month"
              title={t("log.report.noEntries", { month: report.monthTitle })}
              message={t("log.report.noEntriesHint")}
            />
          )}
        </Panel>
      </PageBody>
    </>
  );
}
