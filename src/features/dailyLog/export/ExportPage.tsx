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
import tableStyles from "../EntryTable.module.css";
import { ExportHero } from "./ExportHero";
import styles from "./ExportPage.module.css";
import { EXPORT_TABS } from "./exportTabs";

export function ExportPage({ log }: { log: DailyLog }) {
  const form = useExportController(log.entries);

  return (
    <>
      <ExportHero />
      <PageBody>
        <Tabs label="รูปแบบการส่งออก" tabs={EXPORT_TABS} />
        <Panel title="ช่วงวันที่" note="ไม่ระบุวันที่เพื่อดูทั้งหมด">
          <FieldRow>
            <TextField type="date" label="จากวันที่" value={form.start} onChange={form.setStart} />
            <TextField
              type="date"
              label="ถึงวันที่"
              value={form.end}
              onChange={form.setEnd}
              error={form.rangeError}
            />
          </FieldRow>
        </Panel>

        {form.rows.length > 0 ? (
          <Panel title="ตัวอย่างข้อมูล" note={form.countText}>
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
                ดาวน์โหลด CSV
              </Button>
              <Button icon="table_view" onClick={form.downloadExcel}>
                ดาวน์โหลด Excel (.xlsx)
              </Button>
            </div>
            {form.hasFailed && <Notice tone="error">สร้างไฟล์ไม่สำเร็จ กรุณาลองอีกครั้ง</Notice>}
          </Panel>
        ) : (
          <Panel>
            {form.hasNoEntries ? (
              <EmptyState
                icon="inbox"
                title="ยังไม่มีบันทึก"
                message="เพิ่มบันทึกในปฏิทิน แล้วกลับมาดาวน์โหลดที่นี่"
              />
            ) : (
              <EmptyState
                icon="search"
                title="ไม่มีบันทึกในช่วงวันที่เลือก"
                message="ลองเลือกช่วงวันที่อื่น"
              />
            )}
          </Panel>
        )}
      </PageBody>
    </>
  );
}
