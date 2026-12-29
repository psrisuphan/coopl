import { useCopyNoteController } from "@/controllers/dailyLog/useCopyNoteController";
import type { DailyLog } from "@/models/dailyLog/DailyLog";
import type { LogOwner } from "@/models/dailyLog/LogOwner";
import { Button } from "@/shared/components/Button/Button";
import { Dialog } from "@/shared/components/Dialog/Dialog";
import { Notice } from "@/shared/components/Notice/Notice";
import type { Day } from "@/shared/lib/days";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatDateWithWeekday, shortWeekdayNames } from "@/shared/lib/localDate";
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
  const { language, t } = useLanguage();

  return (
    <Dialog title={t("log.copy.title")} onClose={onClose} busy={picker.busy}>
      <fieldset className={editor.editor} disabled={picker.busy}>
        <p className={styles.preview}>{note}</p>
        <div className={styles.row}>
          <span>{t("log.copy.pickHint")}</span>
          {picker.count > 0 && (
            <button type="button" className={editor.reuse} onClick={picker.clear}>{t("log.copy.clear")}</button>
          )}
        </div>
        <div className={styles.row}>
          <Button variant="quiet" icon="chevron_left" aria-label={t("log.copy.prevMonth")}
            disabled={!picker.previous} onClick={picker.previous} />
          <strong aria-live="polite">{picker.monthLabel}</strong>
          <Button variant="quiet" icon="chevron_right" aria-label={t("log.copy.nextMonth")}
            disabled={!picker.next} onClick={picker.next} />
        </div>
        <div className={styles.grid}>
          {shortWeekdayNames(language).map((name) => <span key={name}>{name}</span>)}
          {picker.cells.map((cell, index) => cell ? (
            <button
              type="button"
              key={cell.date}
              aria-label={formatDateWithWeekday(cell.date, language)}
              aria-pressed={cell.selected}
              disabled={cell.disabled}
              onClick={() => picker.toggle(cell.date)}
            >
              {Number(cell.date.slice(-2))}
            </button>
          ) : <span key={index} />)}
        </div>
        <div className={editor.footer}>
          {picker.changed && <Notice tone="warning">{t("log.copy.changed")}</Notice>}
          {picker.failed && <Notice tone="error">{t("log.copy.failed")}</Notice>}
          <div className={editor.actions}>
            <Button disabled={!picker.count || picker.busy || picker.changed} onClick={picker.copy}>
              {picker.busy
                ? t("log.copy.copying")
                : picker.count ? t("log.copy.copyCount", { count: picker.count }) : t("log.copy.copy")}
            </Button>
            <Button variant="secondary" onClick={onBack}>{t("log.copy.back")}</Button>
          </div>
        </div>
      </fieldset>
    </Dialog>
  );
}
