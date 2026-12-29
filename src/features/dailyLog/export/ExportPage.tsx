import { useExportController } from "@/controllers/dailyLog/useExportController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import { Button } from "@/shared/components/Button/Button";
import { EmptyState } from "@/shared/components/EmptyState/EmptyState";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { PageBody } from "@/shared/components/PageBody/PageBody";
import { Panel } from "@/shared/components/Panel/Panel";
import { Tabs } from "@/shared/components/Tabs/Tabs";
import { useLanguage } from "@/shared/i18n/languageContext";
import tableStyles from "../EntryTable.module.css";
import { ExportHero } from "./ExportHero";
import styles from "./ExportPage.module.css";
import { exportTabs } from "./exportTabs";

export function ExportPage({ log }: { log: DailyLog }) {
  const form = useExportController(log.entries);
  const { t } = useLanguage();

  return (
    <>
      <ExportHero />
      <PageBody>
        <Tabs label={t("log.export.tabsLabel")} tabs={exportTabs(t)} />
        <Panel title={t("log.export.dateRange")} note={t("log.export.dateRangeNote")}>
          <FieldRow>
            <TextField type="date" label={t("log.export.from")} value={form.start} onChange={form.setStart} />
            <TextField
              type="date"
              label={t("log.export.to")}
              value={form.end}
              onChange={form.setEnd}
              error={form.rangeError}
            />
          </FieldRow>
        </Panel>

        {form.rows.length > 0 ? (
          <Panel title={t("log.export.preview")} note={form.countText}>
            <div className={styles.table}>
              <table className={tableStyles.entries}>
                <thead>
                  <tr>
                    {form.headers.map((header) => (
                      <th key={header} scope="col">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {form.rows.map((row) => (
                    <tr key={row[0]}>
                      {row.map((cell, index) => (
                        <td key={index} data-label={form.headers[index]}>
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={styles.actions}>
              <Button variant="secondary" icon="csv" onClick={form.downloadCsv}>
                {t("log.export.downloadCsv")}
              </Button>
              <Button icon="table_view" onClick={form.downloadExcel}>
                {t("log.export.downloadExcel")}
              </Button>
            </div>
            {form.hasFailed && <Notice tone="error">{t("log.export.failed")}</Notice>}
          </Panel>
        ) : (
          <Panel>
            {form.hasNoEntries ? (
              <EmptyState
                icon="inbox"
                title={t("log.export.emptyTitle")}
                message={t("log.export.emptyMessage")}
              />
            ) : (
              <EmptyState
                icon="search"
                title={t("log.export.noneTitle")}
                message={t("log.export.noneMessage")}
              />
            )}
          </Panel>
        )}
      </PageBody>
    </>
  );
}
