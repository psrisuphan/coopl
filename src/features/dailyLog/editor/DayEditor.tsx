import { useDayEditorController } from "@/controllers/dailyLog/useDayEditorController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { Button } from "@/shared/components/Button/Button";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { SegmentedControl } from "@/shared/components/SegmentedControl/SegmentedControl";
import type { Day } from "@/shared/lib/days";
import { CopyNoteDialog } from "./CopyNoteDialog";
import styles from "./DayEditor.module.css";
import { STATUS_OPTIONS } from "./statusOptions";

interface DayEditorProps {
  day: Day;
  owner: LogOwner;
  log: DailyLog;
  onClose: () => void;
  /** Called after saving or deleting, with a message for the user. */
  onDone: (message: string) => void;
}

/** The window for recording one day. */
export function DayEditor({ day, owner, log, onClose, onDone }: DayEditorProps) {
  const { workingDays, workingHours } = owner;
  const editor = useDayEditorController(day, workingDays, log, onDone);

  if (editor.copying) {
    return (
      <CopyNoteDialog
        day={day} note={editor.note} owner={owner} log={log}
        onBack={editor.back} onClose={onClose} onDone={onDone}
      />
    );
  }

  return (
    <Dialog title={editor.title} onClose={onClose} busy={editor.isWorking}>
      <fieldset className={styles.editor} disabled={editor.isWorking}>
        {(editor.holiday || editor.isDayOff) && (
          <p className={styles.hints}>
            {editor.holiday && <span data-status="holiday">{editor.holiday}</span>}
            {editor.isDayOff && <span>วันหยุดตามตาราง</span>}
          </p>
        )}
        <SegmentedControl
          label="สถานะ"
          isLabelVisible
          value={editor.status}
          options={STATUS_OPTIONS}
          onChange={editor.setStatus}
        />
        <TextField
          type="multiline"
          label="โน้ต"
          placeholder="ทำงานอะไรบ้าง…"
          value={editor.note}
          onChange={editor.setNote}
        />
        {editor.startCopy && (
          <button type="button" className={styles.reuse} onClick={editor.startCopy}>
            คัดลอกโน้ตไปวันอื่น
          </button>
        )}
        {editor.reuse && (
          <button type="button" className={styles.reuse} onClick={editor.reuse.apply}>
            ใช้ข้อความจากวันทำงานล่าสุด ({editor.reuse.date})
          </button>
        )}
        <details className={styles.details}>
          <summary>รายละเอียดเพิ่มเติม</summary>
          {editor.status === "working" && (
            <>
              <FieldRow>
                <TextField type="time" label="เวลาเข้างาน" value={editor.startTime} onChange={editor.setStartTime} />
                <TextField type="time" label="เวลาออกงาน" value={editor.endTime} onChange={editor.setEndTime} />
              </FieldRow>
              <div className={styles.hours}>
                {editor.overnight && <span>ออกงานวันถัดไป</span>}
                {editor.startTime || editor.endTime ? (
                  <button type="button" onClick={editor.resetHours}>
                    {workingHours ? `ใช้เวลาปกติ (${workingHours})` : "ล้างเวลา"}
                  </button>
                ) : workingHours && <span>เวลาปกติ {workingHours}</span>}
              </div>
            </>
          )}
          <TextField
            type="multiline"
            label="ปัญหาและแนวทางแก้ไข"
            value={editor.issues}
            onChange={editor.setIssues}
          />
        </details>
        <div className={styles.footer}>
          {editor.hasFailed && (
            <Notice tone="error">
              ทำรายการไม่สำเร็จ ลองอีกครั้งได้โดยไม่ต้องพิมพ์ใหม่
            </Notice>
          )}
          {editor.isConfirmingDelete ? (
            <>
              <Notice tone="warning">ต้องการลบบันทึกนี้ไหม? ลบแล้วจะกู้คืนไม่ได้</Notice>
              <div className={styles.actions}>
                <Button variant="danger" icon="delete_forever" onClick={editor.confirmDelete}>
                  ยืนยันการลบ
                </Button>
                <Button variant="secondary" onClick={editor.cancelDelete}>
                  ยกเลิก
                </Button>
              </div>
            </>
          ) : (
            <div className={styles.actions}>
              <Button icon="check" disabled={editor.isWorking} onClick={editor.save}>
                {editor.isWorking ? "กำลังบันทึก…" : "บันทึก"}
              </Button>
              {editor.canDelete && (
                <Button
                  variant="secondary"
                  icon="delete"
                  disabled={editor.isWorking}
                  onClick={editor.askToDelete}
                >
                  ลบ
                </Button>
              )}
            </div>
          )}
        </div>
      </fieldset>
    </Dialog>
  );
}
