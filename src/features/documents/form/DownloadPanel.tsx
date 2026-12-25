import type { DocumentEditor } from "@/controllers/documents/useDocumentFormController";
import { Button } from "@/shared/components/Button/Button";
import { TextField } from "@/shared/components/Field/TextField";
import { Notice } from "@/shared/components/Notice/Notice";
import styles from "./DownloadPanel.module.css";

/** What is filled in, what will be missing, and the download itself. */
export function DownloadPanel({ editor }: { editor: DocumentEditor }) {
  const { progress, missingFields, isDownloading } = editor;

  return (
    <div className={styles.panel}>
      <p className={styles.progress}>
        กรอกแล้ว {progress.filled}/{progress.total} ช่อง
      </p>
      {missingFields && <Notice tone="warning">ยังไม่ถูกใส่ลงเอกสาร: {missingFields}</Notice>}
      {editor.hasDownloadFailed && (
        <Notice tone="error">สร้างไฟล์ไม่สำเร็จ กรุณาตรวจการเชื่อมต่อแล้วลองอีกครั้ง</Notice>
      )}
      <div className={styles.download}>
        <TextField label="ชื่อไฟล์" value={editor.fileName} onChange={editor.setFileName} />
        <Button icon="download" disabled={isDownloading} onClick={editor.download}>
          {isDownloading ? "กำลังสร้างไฟล์…" : "ดาวน์โหลด PDF"}
        </Button>
      </div>
    </div>
  );
}
