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
  const form = useExportController(log.entries, log.importEntries);
  const { t } = useLanguage();

  return (
    <>
      <ExportHero />
      <PageBody>
        <Tabs label={t("log.export.tabsLabel")} tabs={exportTabs()} />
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

        <Panel title={t("log.import.title")} note={t("log.import.note")}>
          <div className={styles.import}>
            <p className={styles.hint}>{t("log.import.hint")}</p>
            <input
              ref={form.importFileInputRef}
              hidden
              type="file"
              accept=".csv,text/csv"
              onChange={form.handleImportFile}
            />
            <div className={styles.importFile}>
              <Button
                variant="secondary"
                icon="csv"
                disabled={form.importBusy === "reading"}
                onClick={form.chooseImportFile}
              >
                {form.importBusy === "reading"
                  ? t("log.import.reading")
                  : form.importFile ? t("log.import.another") : t("log.import.choose")}
              </Button>
              {form.importFile && <span className={styles.fileName}>{form.importFile.name}</span>}
            </div>
            {form.importError && <Notice tone="error">{form.importError}</Notice>}
            {form.importFailed && <Notice tone="error">{t("log.import.failed")}</Notice>}
            {form.importResult && <Notice tone="success">{form.importResult.text}</Notice>}
            {form.importCounts && (
              <>
                <ul className={styles.importCounts}>
                  <li>{t("log.import.newCount", { count: form.importCounts.newCount })}</li>
                  {form.importCounts.conflictCount > 0 && (
                    <li>{t("log.import.conflictCount", { count: form.importCounts.conflictCount })}</li>
                  )}
                  {form.importCounts.invalidCount > 0 && (
                    <li>{t("log.import.invalidCount", { count: form.importCounts.invalidCount })}</li>
                  )}
                </ul>
                {form.importCounts.conflictCount > 0 && (
                  <label className={styles.importOption}>
                    <input
                      type="checkbox"
                      checked={form.importOverwrite}
                      onChange={(event) => form.setImportOverwrite(event.target.checked)}
                    />
                    {t("log.import.overwrite")}
                  </label>
                )}
                {form.importCounts.conflictCount > 0 && form.importOverwrite && (
                  <Notice tone="warning">{t("log.import.overwriteWarning")}</Notice>
                )}
                {form.importRejected.length > 0 && (
                  <div className={styles.rejected}>
                    <p>{t("log.import.rejectedTitle")}</p>
                    <ul>
                      {form.importRejected.slice(0, 5).map((row) => (
                        <li key={row.key}>{row.text}</li>
                      ))}
                    </ul>
                    {form.importRejected.length > 5 && (
                      <p>{t("log.import.moreRejected", { count: form.importRejected.length - 5 })}</p>
                    )}
                  </div>
                )}
                {form.importRows.length > 0 ? (
                  <div className={`${styles.table} ${styles.importTable}`}>
                    <table className={tableStyles.entries}>
                      <thead>
                        <tr>
                          <th scope="col">{t("log.import.colDate")}</th>
                          <th scope="col">{t("log.import.colStatus")}</th>
                          <th scope="col">{t("log.import.colResult")}</th>
                          <th scope="col">{t("log.import.colNote")}</th>
                          <th scope="col">{t("log.import.colTime")}</th>
                          <th scope="col">{t("log.import.colIssues")}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {form.importRows.map((row) => (
                          <tr key={row.key}>
                            <td data-label={t("log.import.colDate")}>{row.date}</td>
                            <td data-label={t("log.import.colStatus")}>{row.status}</td>
                            <td data-label={t("log.import.colResult")}>{row.result}</td>
                            <td data-label={t("log.import.colNote")}>{row.note}</td>
                            <td data-label={t("log.import.colTime")}>{row.shift || "—"}</td>
                            <td data-label={t("log.import.colIssues")}>{row.issues || "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Notice tone="warning">{t("log.import.noValid")}</Notice>
                )}
                {form.importRows.length > 0 && form.importCounts.toImportCount === 0 && (
                  <Notice tone="warning">{t("log.import.nothingNew")}</Notice>
                )}
                <div className={styles.importActions}>
                  <Button
                    icon="add_row"
                    disabled={form.importCounts.toImportCount === 0 || form.importBusy !== null}
                    onClick={form.importCsv}
                  >
                    {form.importBusy === "importing"
                      ? t("log.import.working")
                      : form.importCounts.actionText}
                  </Button>
                </div>
              </>
            )}
          </div>
        </Panel>
      </PageBody>
    </>
  );
}
