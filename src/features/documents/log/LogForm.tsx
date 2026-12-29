import { DownloadReview } from "../form/DownloadReview";
import { DraftBar } from "../form/DraftBar";
import { useLogFormController, type LogFormProps } from "@/controllers/documents/useLogFormController";
import firstSheet from "@/data/documents/forms/pt02/page-1.png";
import nextSheet from "@/data/documents/forms/pt02/page-2.png";
import { Button } from "@/shared/components/Button/Button";
import { ButtonLink } from "@/shared/components/Button/ButtonLink";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { SelectField } from "@/shared/components/Field/SelectField";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { Panel } from "@/shared/components/Panel/Panel";
import { ROUTES } from "@/shared/config/routes";
import { InkPicker } from "../form/InkPicker";
import { PagePreview } from "../form/PagePreview";
import styles from "./LogForm.module.css";

export function LogForm(props: LogFormProps) {
  const form = useLogFormController(props);
  const { current, count, page, errors, status } = form;

  return (
    <>
      <h1 className={styles.title}>CPE-PT-02 · ตารางบันทึกการปฏิบัติงาน</h1>
      <DraftBar {...form.draft} onDelete={form.reset} />
      <div className={styles.columns}>
        <div className={styles.fields}>
          <Panel title="ช่วงวันที่" note={`${form.dayOptions.length} วัน`}>
            <FieldRow>
              <TextField type="date" label="จากวันที่" value={form.start} onChange={form.changeStart} />
              <TextField type="date" label="ถึงวันที่" value={form.end} onChange={form.changeEnd} error={form.rangeError} />
            </FieldRow>
          </Panel>
          {current ? (
            <>
              <Panel title="ข้อมูลฝึกงาน">
                <div className={styles.stack}>
                  <TextField label="ชื่อ-นามสกุล" {...form.detail("name")} />
                  <FieldRow>
                    <TextField label="รหัสนิสิต" {...form.detail("studentId")} />
                    <TextField label="ปีการศึกษา (พ.ศ.)" placeholder="เช่น 2569" maxLength={4} {...form.detail("year")} />
                  </FieldRow>
                  <TextField label="สถานที่ฝึกงาน" {...form.detail("workplace")} />
                  <TextField label="ชื่อผู้ควบคุมการฝึกงาน" {...form.detail("supervisor")} />
                  <TextField label="ตำแหน่ง" {...form.detail("position")} />
                  <TextField label="เวลาเข้า–ออกงานปกติ" placeholder="เช่น 08:30-17:30" {...form.detail("hours")} />
                </div>
              </Panel>
              <Panel title="รายละเอียดรายวัน">
                <div className={styles.stack}>
                  <p className={styles.hint}>แก้ไขเฉพาะในเอกสารนี้ บันทึกในปฏิทินจะไม่เปลี่ยน</p>
                  <SelectField label="เลือกวันที่" value={current.day} options={form.dayOptions} onChange={form.selectDay} />
                  <TextField label="เวลาเข้า–ออกงาน" {...form.field("hours")} />
                  <TextField type="multiline" label="รายละเอียดงานที่ทำ" {...form.field("description")} />
                  <TextField type="multiline" label="ปัญหาและแนวทางแก้ไข" {...form.field("issues")} />
                </div>
              </Panel>
            </>
          ) : !form.rangeError && (
            <Panel>
              <div className={styles.stack}>
                <p>{props.records.length ? "ไม่มีบันทึกในช่วงวันที่เลือก" : "ยังไม่มีบันทึกงานรายวัน"}</p>
                <ButtonLink to={ROUTES.dailyLog} icon="calendar_month">เปิดปฏิทิน</ButtonLink>
              </div>
            </Panel>
          )}
        </div>
        {current && (
          <aside className={styles.preview} aria-label="ตัวอย่างเอกสาร">
            <div className={styles.pager}>
              <Button variant="secondary" icon="chevron_left" aria-label="หน้าก่อนหน้า"
                disabled={page === 0} onClick={() => form.setPage(page - 1)} />
              <span aria-live="polite">หน้า {page + 1} / {count}</span>
              <Button variant="secondary" icon="chevron_right" aria-label="หน้าถัดไป"
                disabled={page === count - 1} onClick={() => form.setPage(page + 1)} />
            </div>
            <PagePreview page={{ ...form.preview, image: page === 0 ? firstSheet : nextSheet }} />
            <InkPicker label="สีตัวอักษร" value={form.ink} onChange={form.setInk} />
            <DownloadReview reminders={form.reminders} />
            {errors.length > 0 && <Notice tone="warning">{errors[0]}</Notice>}
            {status === "failed" && <Notice tone="error">สร้าง PDF ไม่สำเร็จ กรุณาลองอีกครั้ง</Notice>}
            <Button icon="download" disabled={status === "working" || errors.length > 0} onClick={form.download}>
              {status === "working" ? "กำลังสร้างไฟล์…" : "ดาวน์โหลด PDF"}
            </Button>
          </aside>
        )}
      </div>
    </>
  );
}
