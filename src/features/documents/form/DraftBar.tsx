import type { useDraftController } from "@/controllers/documents/useDraftController";
import { Button } from "@/shared/components/Button/Button";
import styles from "./DraftBar.module.css";

type Props = ReturnType<typeof useDraftController>["controls"] & { onDelete(): void };

export function DraftBar({ persistent, restored, error, canDelete, toggle, onDelete }: Props) {
  return (
    <div className={styles.bar}>
      <label>
        <input type="checkbox" checked={persistent} onChange={toggle} />
        เก็บร่างไว้ในเครื่องนี้
      </label>
      <span role="status">{error || (restored ? "เปิดร่างเดิมแล้ว" : "")}</span>
      {canDelete && (
        <Button variant="quiet" icon="delete" onClick={() => {
          if (window.confirm("ลบร่างและคืนค่าเริ่มต้นของแบบฟอร์มนี้?")) onDelete();
        }}>ลบร่าง</Button>
      )}
    </div>
  );
}
