import { DownloadReview } from "../form/DownloadReview";
import type { DocumentEditor } from "@/controllers/documents/useDocumentFormController";
import { Button } from "@/shared/components/Button/Button";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./DownloadPanel.module.css";

/** What is filled in, what will be missing, and the download itself. */
export function DownloadPanel({ editor }: { editor: DocumentEditor }) {
  const { progress, missingFields, isDownloading } = editor;
  const { t } = useLanguage();

  return (
    <div className={styles.panel}>
      <p className={styles.progress}>
        {t("docs.form.progress", { filled: progress.filled, total: progress.total })}
      </p>
      <DownloadReview reminders={editor.reminders} />
      {missingFields && <Notice tone="warning">{t("docs.form.missing", { fields: missingFields })}</Notice>}
      {editor.hasDownloadFailed && (
        <Notice tone="error">{t("docs.form.downloadFailed")}</Notice>
      )}
      <div className={styles.download}>
        <TextField label={t("docs.form.fileName")} value={editor.fileName} onChange={editor.setFileName} />
        <Button icon="download" disabled={isDownloading} onClick={editor.download}>
          {isDownloading ? t("docs.form.building") : t("docs.form.download")}
        </Button>
      </div>
    </div>
  );
}
