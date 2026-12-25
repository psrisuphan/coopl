import { useDayEditorController } from "@/controllers/dailyLog/useDayEditorController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import { Button } from "@/shared/components/Button/Button";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { SegmentedControl } from "@/shared/components/SegmentedControl/SegmentedControl";
import type { Day } from "@/shared/lib/days";
import styles from "./DayEditor.module.css";
import { STATUS_OPTIONS } from "./statusOptions";

interface DayEditorProps {
  day: Day;
  log: DailyLog;
  onClose: () => void;
  /** Called after saving or deleting, with a message for the user. */
  onDone: (message: string) => void;
}

/** The window for recording one day. */
export function DayEditor({ day, log, onClose, onDone }: DayEditorProps) {
  const editor = useDayEditorController(day, log, onDone);

  return (
    <Dialog title={editor.title} onClose={onClose}>
      <div className={styles.editor}>
        {(editor.holiday || editor.isWeekend) && (
          <p className={styles.hints}>
            {editor.holiday && <span data-status="holiday">{editor.holiday}</span>}
            {editor.isWeekend && <span>วันเสาร์–อาทิตย์</span>}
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
          placeholder="วันนี้ทำอะไรบ้าง…"
          value={editor.note}
          onChange={editor.setNote}
        />
        {editor.hasFailed && (
          <Notice tone="error">
            ทำรายการไม่สำเร็จ ข้อความที่พิมพ์ยังอยู่ กรุณาลองอีกครั้ง
          </Notice>
        )}
        {editor.isConfirmingDelete ? (
          <>
            <Notice tone="warning">ลบบันทึกวันนี้? ลบแล้วกู้คืนไม่ได้</Notice>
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
    </Dialog>
  );
}
