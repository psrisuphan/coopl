import { Button } from "@/shared/ui/Button";
import { TextField } from "@/shared/ui/TextField";
import type { DownloadStatus } from "../controllers/useDocumentForm";
import styles from "./DownloadPanel.module.css";

interface DownloadPanelProps {
  fileName: string;
  onFileNameChange: (name: string) => void;
  status: DownloadStatus;
  onDownload: () => void;
}

export function DownloadPanel(props: DownloadPanelProps) {
  const { fileName, onFileNameChange, status, onDownload } = props;
  const isWorking = status === "working";

  return (
    <div className={styles.panel}>
      <TextField label="ชื่อไฟล์" value={fileName} onChange={onFileNameChange} />
      <Button onClick={onDownload} disabled={isWorking}>
        {isWorking ? "กำลังสร้างไฟล์…" : "ดาวน์โหลด PDF"}
      </Button>
      {status === "failed" && (
        <p role="alert" className={styles.error}>
          สร้างไฟล์ไม่สำเร็จ กรุณาตรวจการเชื่อมต่อแล้วลองอีกครั้ง
        </p>
      )}
    </div>
  );
}
