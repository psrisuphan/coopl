import { useCopyNoteController } from "@/controllers/dailyLog/useCopyNoteController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { Button } from "@/shared/components/Button/Button";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { Notice } from "@/shared/components/Notice/Notice";
import type { Day } from "@/shared/lib/days";
import { formatThaiDateWithWeekday, SHORT_WEEKDAY_NAMES } from "@/shared/lib/thaiDate";
import styles from "./CopyNoteDialog.module.css";
import editor from "./DayEditor.module.css";

interface Props {
  day: Day;
  note: string;
  owner: LogOwner;
  log: DailyLog;
  onBack: () => void;
  onClose: () => void;
  onDone: (message: string) => void;
}

export function CopyNoteDialog({ day, note, owner, log, onBack, onClose, onDone }: Props) {
  const picker = useCopyNoteController(day, note, owner, log, onDone);

  return (
    <Dialog title="คัดลอกโน้ตไปวันอื่น" onClose={onClose} busy={picker.busy}>
      <fieldset className={editor.editor} disabled={picker.busy}>
        <p className={styles.preview}>{note}</p>
        <div className={styles.row}>
          <span>เลือกวันทำงานที่ยังไม่มีบันทึก</span>
          {picker.count > 0 && (
            <button type="button" className={editor.reuse} onClick={picker.clear}>ล้างที่เลือก</button>
          )}
        </div>
        <div className={styles.row}>
          <Button variant="quiet" icon="chevron_left" aria-label="เดือนก่อนหน้า"
            disabled={!picker.previous} onClick={picker.previous} />
          <strong aria-live="polite">{picker.monthLabel}</strong>
          <Button variant="quiet" icon="chevron_right" aria-label="เดือนถัดไป"
            disabled={!picker.next} onClick={picker.next} />
        </div>
        <div className={styles.grid}>
          {SHORT_WEEKDAY_NAMES.map((name) => <span key={name}>{name}</span>)}
          {picker.cells.map((cell, index) => cell ? (
            <button
              type="button"
              key={cell.date}
              aria-label={formatThaiDateWithWeekday(cell.date)}
              aria-pressed={cell.selected}
              disabled={cell.disabled}
              onClick={() => picker.toggle(cell.date)}
            >
              {Number(cell.date.slice(-2))}
            </button>
          ) : <span key={index} />)}
        </div>
        <div className={editor.footer}>
          {picker.changed && <Notice tone="warning">บันทึกต้นทางเปลี่ยนไป กรุณาเปิดใหม่</Notice>}
          {picker.failed && <Notice tone="error">คัดลอกไม่สำเร็จ ลองอีกครั้งได้</Notice>}
          <div className={editor.actions}>
            <Button disabled={!picker.count || picker.busy || picker.changed} onClick={picker.copy}>
              {picker.busy ? "กำลังคัดลอก…" : picker.count ? `คัดลอก ${picker.count} วัน` : "คัดลอก"}
            </Button>
            <Button variant="secondary" onClick={onBack}>กลับ</Button>
          </div>
        </div>
      </fieldset>
    </Dialog>
  );
}
