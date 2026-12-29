import { useDayEditorController } from "@/controllers/dailyLog/useDayEditorController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { Button } from "@/shared/components/Button/Button";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { FieldRow } from "@/shared/components/Field/FieldRow";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { SegmentedControl } from "@/shared/components/SegmentedControl/SegmentedControl";
import { useLanguage } from "@/shared/i18n/languageContext";
import type { Day } from "@/shared/lib/days";
import { CopyNoteDialog } from "./CopyNoteDialog";
import styles from "./DayEditor.module.css";
import { statusOptions } from "./statusOptions";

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
  const editor = useDayEditorController(day, workingDays, log, onDone, onClose);
  const { language, t } = useLanguage();

  if (editor.copying) {
    return (
      <CopyNoteDialog
        day={day} note={editor.note} owner={owner} log={log}
        onBack={editor.back} onClose={onClose} onDone={onDone}
      />
    );
  }

  return (
    <Dialog
      title={editor.title}
      onClose={editor.requestClose}
      busy={editor.isWorking}
      confirmClose={editor.isDirty}
    >
      <fieldset className={styles.editor} disabled={editor.isWorking}>
        {(editor.holiday || editor.isDayOff) && (
          <p className={styles.hints}>
            {editor.holiday && <span data-status="holiday">{editor.holiday}</span>}
            {editor.isDayOff && <span>{t("log.calendar.dayOff")}</span>}
          </p>
        )}
        <SegmentedControl
          label={t("log.editor.status")}
          isLabelVisible
          value={editor.status}
          options={statusOptions(language)}
          onChange={editor.setStatus}
        />
        <TextField
          type="multiline"
          label={t("log.editor.note")}
          placeholder={t("log.editor.notePlaceholder")}
          value={editor.note}
          onChange={editor.setNote}
        />
        {editor.startCopy && (
          <button type="button" className={styles.reuse} onClick={editor.startCopy}>
            {t("log.editor.copyToOther")}
          </button>
        )}
        {editor.reuse && (
          <button type="button" className={styles.reuse} onClick={editor.reuse.apply}>
            {t("log.editor.useLatest", { date: editor.reuse.date })}
          </button>
        )}
        <details className={styles.details}>
          <summary>{t("log.editor.moreDetails")}</summary>
          {editor.status === "working" && (
            <>
              <FieldRow>
                <TextField type="time" label={t("log.editor.startTime")} value={editor.startTime} onChange={editor.setStartTime} />
                <TextField type="time" label={t("log.editor.endTime")} value={editor.endTime} onChange={editor.setEndTime} />
              </FieldRow>
              <div className={styles.hours}>
                {editor.overnight && <span>{t("log.editor.overnight")}</span>}
                {editor.startTime || editor.endTime ? (
                  <button type="button" onClick={editor.resetHours}>
                    {workingHours
                      ? t("log.editor.useNormalHours", { hours: workingHours })
                      : t("log.editor.clearTimes")}
                  </button>
                ) : workingHours && <span>{t("log.editor.normalHours", { hours: workingHours })}</span>}
              </div>
            </>
          )}
          <TextField
            type="multiline"
            label={t("log.editor.issues")}
            value={editor.issues}
            onChange={editor.setIssues}
          />
        </details>
        <div className={styles.footer}>
          {editor.hasFailed && (
            <Notice tone="error">
              {t("log.editor.failed")}
            </Notice>
          )}
          {editor.isConfirmingDelete ? (
            <>
              <Notice tone="warning">{t("log.editor.confirmDelete")}</Notice>
              <div className={styles.actions}>
                <Button variant="danger" icon="delete_forever" onClick={editor.confirmDelete}>
                  {t("log.editor.confirmDeleteButton")}
                </Button>
                <Button variant="secondary" onClick={editor.cancelDelete}>
                  {t("log.editor.cancel")}
                </Button>
              </div>
            </>
          ) : (
            <div className={styles.actions}>
              <Button icon="check" disabled={editor.isWorking} onClick={editor.save}>
                {editor.isWorking ? t("log.editor.saving") : t("log.editor.save")}
              </Button>
              {editor.canDelete && (
                <Button
                  variant="secondary"
                  icon="delete"
                  disabled={editor.isWorking}
                  onClick={editor.askToDelete}
                >
                  {t("log.editor.delete")}
                </Button>
              )}
            </div>
          )}
        </div>
      </fieldset>
    </Dialog>
  );
}
