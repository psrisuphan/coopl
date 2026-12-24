import { Link } from "react-router";
import { ROUTES } from "@/shared/config/routes";
import { Button } from "@/shared/ui/Button";
import { FieldRow } from "@/shared/ui/FieldRow";
import { PageBody } from "@/shared/ui/PageBody";
import { PageHero } from "@/shared/ui/PageHero";
import { TextField } from "@/shared/ui/TextField";
import heroArt from "../assets/hero-export.svg";
import { useExport } from "../controllers/useExport";
import type { EntryMap } from "../domain/entry";
import type { LogOwner } from "../domain/owner";
import { EntryTable } from "./EntryTable";
import styles from "./ExportPage.module.css";
import { WithEntries } from "./WithEntries";

export function ExportPage({ owner }: { owner: LogOwner }) {
  return (
    <>
      <PageHero
        title="ส่งออกบันทึก"
        description="เว้นวันที่ว่างไว้เพื่อส่งออกทั้งหมด"
        art={heroArt}
        tone="blue"
      />
      <PageBody>
        <Link to={ROUTES.dailyLog}>บันทึกงานรายวัน</Link>
        <WithEntries owner={owner}>{(log) => <ExportContent entries={log.entries} />}</WithEntries>
      </PageBody>
    </>
  );
}

function ExportContent({ entries }: { entries: EntryMap }) {
  const form = useExport(entries);
  const isEmpty = form.selected.length === 0;

  return (
    <div className={styles.content}>
      <FieldRow>
        <TextField type="date" label="จากวันที่" value={form.start} onChange={form.setStart} />
        <TextField
          type="date"
          label="ถึงวันที่"
          value={form.end}
          onChange={form.setEnd}
          error={form.isBackwards ? "วันที่สิ้นสุดต้องไม่ก่อนวันที่เริ่มต้น" : undefined}
        />
      </FieldRow>
      <div className={styles.actions}>
        <Button onClick={form.downloadExcel} disabled={isEmpty}>
          ดาวน์โหลด Excel
        </Button>
        <Button variant="outlined" onClick={form.downloadCsv} disabled={isEmpty}>
          ดาวน์โหลด CSV
        </Button>
        <span>{form.selected.length} รายการ</span>
      </div>
      {form.hasFailed && <p role="alert">สร้างไฟล์ไม่สำเร็จ กรุณาลองอีกครั้ง</p>}
      {isEmpty ? <p>ไม่มีบันทึกในช่วงนี้</p> : <EntryTable entries={form.selected} />}
    </div>
  );
}
