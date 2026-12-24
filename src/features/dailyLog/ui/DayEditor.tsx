import { formatThaiDateWithWeekday } from "@/shared/lib/thaiDate";
import type { Day } from "@/shared/lib/days";
import { Button } from "@/shared/ui/Button";
import { Dialog } from "@/shared/ui/Dialog";
import { RadioGroup } from "@/shared/ui/RadioGroup";
import { TextField } from "@/shared/ui/TextField";
import { useDayEditor } from "../controllers/useDayEditor";
import type { DailyLog } from "../controllers/useEntries";
import { STATUS_LABELS, STATUSES } from "../domain/entry";
import { holidayName, isWeekend } from "../domain/workdays";
import styles from "./DayEditor.module.css";

const STATUS_OPTIONS = STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }));

interface DayEditorProps {
  day: Day;
  log: DailyLog;
  onClose: () => void;
  /** Called after saving or deleting, with a message for the user. */
  onDone: (message: string) => void;
}

/** The window for recording one day. */
export function DayEditor({ day, log, onClose, onDone }: DayEditorProps) {
  const editor = useDayEditor(day, log, onDone);
  const isWorking = editor.editorStatus === "working";
  const hint = [holidayName(day), isWeekend(day) && "วันเสาร์–อาทิตย์"].filter(Boolean).join(" · ");

  return (
    <Dialog title={formatThaiDateWithWeekday(day)} onClose={onClose}>
      <div className={styles.editor}>
        {hint && <p className={styles.hint}>{hint}</p>}
        <RadioGroup
          label="สถานะ"
          value={editor.status}
          options={STATUS_OPTIONS}
          onChange={editor.setStatus}
        />
        <TextField
          type="multiline"
          label="วันนี้ทำอะไรบ้าง"
          value={editor.note}
          onChange={editor.setNote}
        />
        {editor.editorStatus === "failed" && (
          <p role="alert" className={styles.error}>
            ทำรายการไม่สำเร็จ ข้อความที่พิมพ์ยังอยู่ กรุณาลองอีกครั้ง
          </p>
        )}
        {editor.editorStatus === "confirming-delete" ? (
          <div className={styles.actions} role="alert">
            <p>ลบบันทึกวันนี้? ลบแล้วกู้คืนไม่ได้</p>
            <Button variant="danger" onClick={editor.confirmDelete}>
              ยืนยันการลบ
            </Button>
            <Button variant="outlined" onClick={editor.cancelDelete}>
              ยกเลิก
            </Button>
          </div>
        ) : (
          <div className={styles.actions}>
            <Button onClick={editor.save} disabled={isWorking}>
              {isWorking ? "กำลังบันทึก…" : "บันทึก"}
            </Button>
            {editor.canDelete && (
              <Button variant="quiet" onClick={editor.askToDelete} disabled={isWorking}>
                ลบ
              </Button>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
}
